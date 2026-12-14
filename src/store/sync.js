// Keeps the app's data in localStorage in step with the LuxePMS API (Cloudflare D1),
// so every browser and device sees the same rooms, bookings, guests, orders and settings.
//
// How it works:
// - Every write to a synced localStorage key (from any page) is noticed here and pushed
//   to the API shortly after. Pages keep reading and writing localStorage as before.
// - Changes made elsewhere are pulled every 20 s and when the tab regains focus.
// - Lists are synced record by record (see SPLIT), so parallel edits to different
//   records are all kept; for the same record, the last save wins.
// - First sync of a browser: see MERGE_ON_FIRST_SYNC for what it uploads.
import apiClient from '../services/apiClient';
import { useAuthStore } from './authStore';

// Everything the app saves in the browser, except the login itself.
// Whole keys are one document each: setup data that managers change.
const WHOLE = [
  'pms_properties', 'pms_users', 'pms_roles',
  'global_room_types', 'pms_rate_plans', 'pms_rate_seasons', 'pms_discounts', 'pms_ota_discounts',
  'pms_linked_rates', 'pms_discount_settings', 'pms_one_click', 'pms_services',
  'pms_payment_options', 'pms_addons', 'pms_mlos', 'pms_expedia_promotions', 'pms_airbnb',
];
// Split keys are stored one record per row ("<key>~<id>"), so people editing
// different records at the same time don't overwrite each other.
//   object: { [id]: value }   (channel rates, keyed by rate plan)
//   array:  [{ id, ... }]     (lists of records)
const SPLIT = {
  pms_channel_rates: 'object',
  global_rooms: 'array', global_bookings: 'array', global_guests: 'array', global_pos_orders: 'array',
  global_menu_items: 'array', global_inventory: 'array', global_service_requests: 'array',
  global_maintenance: 'array', global_whatsapp_logs: 'array', global_activity_logs: 'array',
  global_campaigns: 'array', pms_rate_logs: 'array', pms_inventory_logs: 'array',
  pms_payments: 'array', pms_invoices: 'array', pms_petty_cash: 'array', pms_money_requests: 'array',
  pms_night_audits: 'array', pms_cleaning_tasks: 'array', pms_inspections: 'array',
  pms_lost_and_found: 'array', pms_suppliers: 'array', pms_stock_movements: 'array', pms_travel_agents: 'array',
  pms_held_orders: 'array',
};
// On a browser's first sync, records that only it has are uploaded for these keys
// (bookings, guests, orders... made before syncing are all kept). For other keys,
// which the app pre-fills on a new browser (rooms, rates), the server copy wins.
const MERGE_ON_FIRST_SYNC = new Set([
  'global_bookings', 'global_guests', 'global_pos_orders', 'global_service_requests',
  'global_maintenance', 'global_whatsapp_logs', 'global_activity_logs', 'global_campaigns',
  'global_menu_items', 'global_inventory', 'pms_rate_logs', 'pms_inventory_logs',
]);
const SYNCED = [...WHOLE, ...Object.keys(SPLIT)];
const SEP = '~';
const SYNC_VERSION = 4; // must match the API; it refuses other versions with 426
const HEADERS = { headers: { 'X-Sync-Version': String(SYNC_VERSION) } };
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
let afterFirstPull = [];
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
const atStart = {};      // split base key -> record ids this browser had before syncing began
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
      const res = await apiClient.put(`/data/${encodeURIComponent(serverKey)}`, { value: JSON.parse(json) }, HEADERS);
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

function dropRecords(baseKey, ids) {
  const drop = new Set(ids);
  if (SPLIT[baseKey] === 'object') {
    const obj = readJson(baseKey, {});
    for (const id of drop) delete obj[id];
    writeQuietly(baseKey, obj);
  } else {
    const arr = readJson(baseKey, []);
    writeQuietly(baseKey, (Array.isArray(arr) ? arr : []).filter((r) => !drop.has(String(r?.id))));
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key: baseKey } }));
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
      // Replace every local copy with this id, so duplicates left by older versions heal.
      const rest = list.filter((r) => !(r && String(r.id) === id));
      if (value !== null) {
        if (at >= 0) rest.splice(Math.min(at, rest.length), 0, value);
        else rest.unshift(value); // new records show first, as when created here
      }
      writeQuietly(baseKey, rest);
    }
    known[baseKey] = known[baseKey] || new Set();
    if (value === null) known[baseKey].delete(id); else known[baseKey].add(id);
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key: baseKey } }));
}

async function pull({ first = false } = {}) {
  if (!running) return;
  try {
    const { data } = await apiClient.get('/data', { ...HEADERS, params: { since: first ? 0 : cursor } });
    const serverBases = new Set();
    for (const item of data.items) {
      serverBases.add(item.key.split(SEP)[0]);
      applyRemote(item.key, item.value);
    }
    cursor = Math.max(cursor, data.cursor);
    sessionStorage.removeItem('pms_reloaded_for_update');
    if (first) {
      ready = true;
      for (const key of SYNCED) {
        if (store.getItem(key) === null) continue;
        if (!serverBases.has(key)) { schedulePush(key); continue; } // server has none: upload ours
        if (!SPLIT[key]) continue; // whole keys: the server copy wins
        // Records only this browser has: keep and upload those it had before syncing
        // (when the key merges); drop the rest, e.g. sample data a page filled in while loading.
        const onServer = known[key] || new Set();
        const local = recordsOf(key);
        const extra = Object.keys(local).filter((id) => !onServer.has(id));
        const keep = extra.filter((id) => MERGE_ON_FIRST_SYNC.has(key) && atStart[key]?.has(id));
        if (keep.length < extra.length) dropRecords(key, extra.filter((id) => !keep.includes(id)));
        if (keep.length) schedulePush(key);
      }
      earlyWrites.clear();
      // Now that this browser holds the shared data, run migrations on it; their
      // writes are uploaded like any other change.
      for (const fn of afterFirstPull) {
        try { fn(); } catch (e) { console.error('Migration after sync failed', e); }
      }
    }
    setStatus(pending.size ? 'syncing' : 'synced');
  } catch (err) {
    handleError(err);
  }
}

function handleError(err) {
  if (err?.response?.status === 426) {
    // The API was updated and this page is an older version: load the new one (once).
    if (!sessionStorage.getItem('pms_reloaded_for_update')) {
      sessionStorage.setItem('pms_reloaded_for_update', '1');
      window.location.reload();
    }
    setStatus('offline');
    return;
  }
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
  for (const key of Object.keys(SPLIT)) atStart[key] = new Set(Object.keys(recordsOf(key)));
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
// options.afterFirstPull: functions to run once this browser has the server's data.
export function installSync({ afterFirstPull: hooks = [] } = {}) {
  if (installed) return;
  installed = true;
  afterFirstPull = hooks;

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
