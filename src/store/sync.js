// Keeps room, rate and booking data in localStorage in step with the LuxePMS API (Cloudflare D1),
// so every browser and device sees the same rooms, room types, rate plans and rates.
//
// How it works:
// - Every write to a synced localStorage key (from any page) is noticed here and pushed
//   to the API shortly after. Pages keep reading and writing localStorage as before.
// - Changes made elsewhere are pulled every 20 s and when the tab regains focus.
// - On first sync, the server copy wins. Keys the server doesn't have yet are uploaded
//   from this browser (that is how existing browser data moves to the server).
// - Last write wins per key. Channel rates are synced per rate plan, so two people
//   editing different rooms' rates don't overwrite each other.
import apiClient from '../services/apiClient';
import { useAuthStore } from './authStore';

const SYNCED = [
  'global_room_types', 'global_rooms', 'pms_rate_plans', 'pms_rate_seasons', 'pms_discounts',
  'pms_ota_discounts', 'pms_linked_rates', 'pms_discount_settings', 'pms_one_click',
  'pms_rate_logs', 'pms_inventory_logs', 'pms_channel_rates', 'global_bookings',
];
// Keys stored on the server one record per row ("<key>~<id>"), so people editing
// different records at the same time don't overwrite each other.
//   object: { [id]: value }   (channel rates, keyed by rate plan)
//   array:  [{ id, ... }]     (bookings, keyed by booking id)
const SPLIT = { pms_channel_rates: 'object', global_bookings: 'array' };
const SEP = '~';
const SAFE_ID = /^[A-Za-z0-9_-]{1,80}$/;
const POLL_MS = 20000;
const PUSH_DELAY_MS = 700;
const CHANGE_EVENT = 'pms-store-change';
export const STATUS_EVENT = 'pms-sync-status';

const isSynced = (key) => SYNCED.includes(key);
const store = window.localStorage;
const rawSet = Storage.prototype.setItem;
const rawRemove = Storage.prototype.removeItem;
const rawGet = Storage.prototype.getItem;

let running = false;
let ready = false;       // first pull finished; until then the server copy must win
const earlyWrites = new Set(); // keys written locally before the first pull finished
let cursor = 0;
let pollTimer = null;
let applyingRemote = false;
const pushTimers = {};   // base key -> timer
const pending = new Set(); // base keys with local changes not yet on the server
const generation = {};   // base key -> count of local changes, to spot edits made during a push
const synced = {};       // server key -> JSON last known to match the server
const known = {};        // split base key -> Set of record ids this browser has seen locally
let status = 'idle';     // idle | syncing | synced | offline

export const getSyncStatus = () => status;
function setStatus(s) {
  if (s === status) return;
  status = s;
  window.dispatchEvent(new CustomEvent(STATUS_EVENT, { detail: s }));
}

function readJson(key, fallback) {
  try { return JSON.parse(store.getItem(key)) ?? fallback; } catch { return fallback; }
}

// Records of a split key as { id: json }.
function recordsOf(baseKey) {
  const out = {};
  if (SPLIT[baseKey] === 'object') {
    const obj = readJson(baseKey, {});
    for (const id of Object.keys(obj)) if (SAFE_ID.test(id)) out[id] = JSON.stringify(obj[id]);
  } else {
    const arr = readJson(baseKey, []);
    if (Array.isArray(arr)) for (const r of arr) if (r && SAFE_ID.test(String(r.id))) out[String(r.id)] = JSON.stringify(r);
  }
  return out;
}

// Split a base key's current local value into the documents stored on the server.
function partsOf(baseKey) {
  if (!SPLIT[baseKey]) {
    const raw = store.getItem(baseKey);
    return { [baseKey]: raw === null ? 'null' : raw };
  }
  const recs = recordsOf(baseKey);
  const parts = {};
  for (const [id, json] of Object.entries(recs)) parts[baseKey + SEP + id] = json;
  // Records this browser had and has since removed are deleted on the server too.
  for (const id of known[baseKey] || []) if (!(id in recs)) parts[baseKey + SEP + id] = 'null';
  return parts;
}

async function push(baseKey) {
  delete pushTimers[baseKey];
  if (!running) return;
  const gen = generation[baseKey];
  const parts = partsOf(baseKey);
  setStatus('syncing');
  try {
    for (const [serverKey, json] of Object.entries(parts)) {
      if (synced[serverKey] === json) continue;
      const res = await apiClient.put(`/data/${encodeURIComponent(serverKey)}`, { value: JSON.parse(json) });
      synced[serverKey] = json;
      // Our own write: skip past it on the next pull only if nothing else changed in between.
      if (res.data.version === cursor + 1) cursor = res.data.version;
    }
    if (SPLIT[baseKey]) known[baseKey] = new Set(Object.keys(recordsOf(baseKey)));
    if (generation[baseKey] === gen) pending.delete(baseKey); // else a newer push is queued
    setStatus(pending.size ? 'syncing' : 'synced');
  } catch (err) {
    handleError(err);
    if (running) pushTimers[baseKey] = setTimeout(() => push(baseKey), 10000); // retry
  }
}

function schedulePush(baseKey) {
  if (!running || applyingRemote) return;
  if (!ready) { earlyWrites.add(baseKey); return; }
  pending.add(baseKey);
  generation[baseKey] = (generation[baseKey] || 0) + 1;
  clearTimeout(pushTimers[baseKey]);
  pushTimers[baseKey] = setTimeout(() => push(baseKey), PUSH_DELAY_MS);
}

function writeQuietly(key, value) {
  applyingRemote = true;
  try {
    if (value === undefined) rawRemove.call(store, key);
    else rawSet.call(store, key, JSON.stringify(value));
  } finally {
    applyingRemote = false;
  }
}

// Write a server value into localStorage without echoing it back to the server.
function applyRemote(serverKey, value) {
  const json = value === null ? 'null' : JSON.stringify(value);
  const previous = synced[serverKey];
  synced[serverKey] = json;
  const [baseKey, id] = serverKey.split(SEP);

  if (!SPLIT[baseKey] || !id) {
    if (pending.has(baseKey)) return; // local edits waiting to upload win
    writeQuietly(baseKey, value === null ? undefined : value);
  } else {
    const localJson = recordsOf(baseKey)[id];
    // This record was changed or deleted here and not uploaded yet: keep the local version.
    if (pending.has(baseKey) && localJson !== previous) return;
    if (SPLIT[baseKey] === 'object') {
      const obj = readJson(baseKey, {});
      if (value === null) delete obj[id]; else obj[id] = value;
      writeQuietly(baseKey, obj);
    } else {
      const arr = readJson(baseKey, []);
      const list = Array.isArray(arr) ? arr : [];
      const at = list.findIndex((r) => r && String(r.id) === id);
      if (value === null) { if (at >= 0) list.splice(at, 1); }
      else if (at >= 0) list[at] = value;
      else list.unshift(value); // new bookings show first, as when created here
      writeQuietly(baseKey, list);
    }
    known[baseKey] = known[baseKey] || new Set();
    if (value === null) known[baseKey].delete(id); else known[baseKey].add(id);
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key: baseKey } }));
}

async function pull({ first = false } = {}) {
  if (!running) return;
  try {
    const { data } = await apiClient.get('/data', { params: { since: first ? 0 : cursor } });
    const serverBases = new Set();
    for (const item of data.items) {
      serverBases.add(item.key.split(SEP)[0]);
      applyRemote(item.key, item.value);
    }
    cursor = Math.max(cursor, data.cursor);
    if (first) {
      ready = true;
      for (const key of SYNCED) {
        if (store.getItem(key) === null) continue;
        // Split keys merge: records only this browser has are uploaded, so bookings
        // made on different devices before syncing are all kept.
        // Other keys: the server copy wins; upload only if the server has none yet.
        if (SPLIT[key] || !serverBases.has(key)) schedulePush(key);
      }
      earlyWrites.clear();
    }
    setStatus(pending.size ? 'syncing' : 'synced');
  } catch (err) {
    handleError(err);
  }
}

function handleError(err) {
  if (err?.response?.status === 401) {
    // Session expired or account disabled: sign out so the user logs in again.
    stop();
    useAuthStore.getState().logout();
    return;
  }
  setStatus('offline');
}

function start() {
  if (running) return;
  running = true;
  cursor = 0;
  setStatus('syncing');
  pull({ first: true });
  pollTimer = setInterval(() => pull({ first: !ready }), POLL_MS);
}

function stop() {
  running = false;
  ready = false;
  earlyWrites.clear();
  clearInterval(pollTimer);
  Object.values(pushTimers).forEach(clearTimeout);
  for (const k of Object.keys(pushTimers)) delete pushTimers[k];
  pending.clear();
  for (const k of Object.keys(synced)) delete synced[k];
  for (const k of Object.keys(known)) delete known[k];
  setStatus('idle');
}

let installed = false;
export function installSync() {
  if (installed) return;
  installed = true;

  // Notice every write to a synced key, whichever page makes it.
  // Also announce the change, so lists held in React state (e.g. bookings) refresh.
  const changed = (key) => {
    schedulePush(key);
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key } }));
  };
  Storage.prototype.setItem = function (key, value) {
    const before = this === store && isSynced(key) ? rawGet.call(this, key) : null;
    rawSet.call(this, key, value);
    if (this === store && isSynced(key) && before !== String(value)) changed(key);
  };
  Storage.prototype.removeItem = function (key) {
    rawRemove.call(this, key);
    if (this === store && isSynced(key)) changed(key);
  };

  window.addEventListener('focus', () => pull({ first: !ready }));
  window.addEventListener('online', () => pull({ first: !ready }));

  const sync = (token) => (token ? start() : stop());
  sync(useAuthStore.getState().token);
  useAuthStore.subscribe((s, prev) => { if (s.token !== prev.token) sync(s.token); });
}
