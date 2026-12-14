// Keeps room & rate data in localStorage in step with the LuxePMS API (Cloudflare D1),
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
  'pms_rate_logs', 'pms_inventory_logs', 'pms_channel_rates',
];
const RATES = 'pms_channel_rates'; // object keyed by planId; synced as one server key per plan
const SEP = '~';
const POLL_MS = 20000;
const PUSH_DELAY_MS = 700;
const CHANGE_EVENT = 'pms-store-change';
export const STATUS_EVENT = 'pms-sync-status';

const isSynced = (key) => SYNCED.includes(key);
const store = window.localStorage;
const rawSet = Storage.prototype.setItem;
const rawRemove = Storage.prototype.removeItem;

let running = false;
let ready = false;       // first pull finished; until then the server copy must win
const earlyWrites = new Set(); // keys written locally before the first pull finished
let cursor = 0;
let pollTimer = null;
let applyingRemote = false;
const pushTimers = {};   // base key -> timer
const pending = new Set(); // base keys with local changes not yet on the server
const synced = {};       // server key -> JSON last known to match the server
let status = 'idle';     // idle | syncing | synced | offline

export const getSyncStatus = () => status;
function setStatus(s) {
  if (s === status) return;
  status = s;
  window.dispatchEvent(new CustomEvent(STATUS_EVENT, { detail: s }));
}

// Split a base key's current local value into the documents stored on the server.
function partsOf(baseKey) {
  const raw = store.getItem(baseKey);
  if (baseKey !== RATES) return { [baseKey]: raw === null ? 'null' : raw };
  let obj = {};
  try { obj = JSON.parse(raw) || {}; } catch { /* keep empty */ }
  const parts = {};
  for (const planId of Object.keys(obj)) parts[`${RATES}${SEP}${planId}`] = JSON.stringify(obj[planId]);
  // Plans that disappeared locally must be deleted on the server too.
  for (const k of Object.keys(synced)) if (k.startsWith(RATES + SEP) && !(k in parts)) parts[k] = 'null';
  return parts;
}

async function push(baseKey) {
  delete pushTimers[baseKey];
  if (!running) return;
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
    pending.delete(baseKey);
    setStatus(pending.size ? 'syncing' : 'synced');
  } catch (err) {
    handleError(err);
    pushTimers[baseKey] = setTimeout(() => push(baseKey), 10000); // retry
  }
}

function schedulePush(baseKey) {
  if (!running || applyingRemote) return;
  if (!ready) { earlyWrites.add(baseKey); return; }
  pending.add(baseKey);
  clearTimeout(pushTimers[baseKey]);
  pushTimers[baseKey] = setTimeout(() => push(baseKey), PUSH_DELAY_MS);
}

// Write a server value into localStorage without echoing it back to the server.
function applyRemote(serverKey, value) {
  const json = value === null ? 'null' : JSON.stringify(value);
  synced[serverKey] = json;
  const [baseKey, planId] = serverKey.split(SEP);
  if (pending.has(baseKey)) return; // local edits waiting to upload win
  applyingRemote = true;
  try {
    if (planId) {
      let obj = {};
      try { obj = JSON.parse(store.getItem(RATES)) || {}; } catch { /* keep empty */ }
      if (value === null) delete obj[planId]; else obj[planId] = value;
      rawSet.call(store, RATES, JSON.stringify(obj));
    } else if (value === null) {
      rawRemove.call(store, baseKey);
    } else {
      rawSet.call(store, baseKey, json);
    }
  } finally {
    applyingRemote = false;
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
      // Upload anything this browser has that the server doesn't yet. Keys the server
      // already has keep the server copy, even if a page rewrote them while loading.
      for (const key of SYNCED) {
        if (!serverBases.has(key) && store.getItem(key) !== null) schedulePush(key);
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
  setStatus('idle');
}

let installed = false;
export function installSync() {
  if (installed) return;
  installed = true;

  // Notice every write to a synced key, whichever page makes it.
  Storage.prototype.setItem = function (key, value) {
    rawSet.call(this, key, value);
    if (this === store && isSynced(key)) schedulePush(key);
  };
  Storage.prototype.removeItem = function (key) {
    rawRemove.call(this, key);
    if (this === store && isSynced(key)) schedulePush(key);
  };

  window.addEventListener('focus', () => pull({ first: !ready }));
  window.addEventListener('online', () => pull({ first: !ready }));

  const sync = (token) => (token ? start() : stop());
  sync(useAuthStore.getState().token);
  useAuthStore.subscribe((s, prev) => { if (s.token !== prev.token) sync(s.token); });
}
