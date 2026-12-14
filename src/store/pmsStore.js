// Single source of truth for room & rate data.
// Everything is kept in localStorage (the same storage the rest of the app uses),
// and every page reads it through usePms() so a change on one page shows everywhere.
import { useEffect, useState, useCallback } from 'react';

export const KEYS = {
  roomTypes: 'global_room_types',
  rooms: 'global_rooms',
  bookings: 'global_bookings',
  posOrders: 'global_pos_orders',
  ratePlans: 'pms_rate_plans',
  seasons: 'pms_rate_seasons',
  rates: 'pms_channel_rates',
  discounts: 'pms_discounts',
  otaDiscounts: 'pms_ota_discounts',
  linkedRates: 'pms_linked_rates',
  discountSettings: 'pms_discount_settings',
  oneClickConfig: 'pms_one_click',
  rateLogs: 'pms_rate_logs',
  inventoryLogs: 'pms_inventory_logs',
  whatsappLogs: 'global_whatsapp_logs',
  guests: 'global_guests',
  menuItems: 'global_menu_items',
  inventory: 'global_inventory',
  serviceRequests: 'global_service_requests',
  maintenance: 'global_maintenance',
  activityLogs: 'global_activity_logs',
  campaigns: 'global_campaigns',
};

export const MEAL_PLANS = [
  { code: 'EP', label: 'EP (Room Only)' },
  { code: 'CP', label: 'CP (Breakfast)' },
  { code: 'MAP', label: 'MAP (Half Board)' },
  { code: 'AP', label: 'AP (Full Board)' },
];

export const CHANNELS = ['Booking Engine', 'Agoda', 'Desiya', 'Expedia', 'Goibibo'];

export const HK_STATUSES = ['Clean', 'Dirty', 'Repair Required', 'Closed for Maintenance'];

export const CATEGORY_TYPES = ['Room', 'Suite', 'Apartment', 'Villa', 'Dormitory'];

const EVENT = 'pms-store-change';

// ---------- low level ----------
export function read(name) {
  const key = KEYS[name] || name;
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return defaultFor(name);
    return JSON.parse(raw) ?? defaultFor(name);
  } catch {
    return defaultFor(name);
  }
}

export function write(name, value) {
  const key = KEYS[name] || name;
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { key } }));
}

function defaultFor(name) {
  return ['rates', 'oneClickConfig', 'discountSettings'].includes(name) ? {} : [];
}

export const newId = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

// React hook: [value, setValue]. Re-renders when any page writes the same key
// (same tab via custom event, other tabs via the storage event).
export function usePms(name) {
  const [value, setValue] = useState(() => normalize(name, read(name)));
  useEffect(() => {
    const key = KEYS[name] || name;
    const sync = (e) => {
      const changed = e.detail?.key ?? e.key;
      if (changed === key) setValue(normalize(name, read(name)));
    };
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [name]);
  const save = useCallback((next) => {
    const resolved = typeof next === 'function' ? next(normalize(name, read(name))) : next;
    write(name, resolved);
  }, [name]);
  return [value, save];
}

// ---------- shapes ----------
export function normalizeRoomType(t, i = 0) {
  return {
    id: t.id || `RT-${i + 1}`,
    categoryName: t.categoryName || t.category || 'Unnamed',
    baseOccupancy: Number(t.baseOccupancy ?? t.base ?? 2),
    maxOccupancy: Number(t.maxOccupancy ?? t.max ?? 3),
    baseRate: Number(t.baseRate ?? t.rate ?? 0),
    extraBeds: Number(t.extraBeds ?? t.eBed ?? 0),
    extraBedCost: Number(t.extraBedCost ?? 0),
    children: Number(t.children ?? t.child ?? 0),
    childCost: Number(t.childCost ?? 0),
    categoryType: t.categoryType || 'Room',
    priority: Number(t.priority ?? 0),
    description: t.description || '',
    status: t.status || 'Active',
    metaStatus: t.metaStatus || 'Active',
    hkNumbers: t.hkNumbers || {},
  };
}

export function normalizeRoom(r) {
  return {
    ...r,
    id: r.id || `RM-${r.roomNumber}`,
    roomNumber: String(r.roomNumber ?? r.id ?? ''),
    categoryName: r.categoryName || r.category || r.type || '',
    floor: r.floor || 'Floor 1',
    status: r.status || 'Available',
    // Housekeeping pages update `condition` only, so it is the most recent value when valid.
    hkStatus: HK_STATUSES.includes(r.condition) ? r.condition : r.condition === 'Out of Order' ? 'Repair Required' : r.hkStatus || 'Clean',
  };
}

// Housekeeping pages still read/write `condition`; keep both fields in step.
export function withHkStatus(room, hkStatus) {
  return { ...room, hkStatus, condition: hkStatus };
}

function normalize(name, value) {
  if (name === 'roomTypes') return (value || []).map(normalizeRoomType);
  if (name === 'rooms') return (value || []).map(normalizeRoom);
  return value;
}

// ---------- derived helpers ----------
export const roomsOfType = (rooms, typeName) =>
  rooms.filter((r) => r.categoryName === typeName).sort((a, b) => a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true }));

export const plansForType = (plans, typeId) => plans.filter((p) => p.roomTypeId === typeId);

export function floorLabel(floor) {
  const n = parseInt(String(floor).replace(/\D/g, ''), 10);
  if (/ground/i.test(floor) || n === 0) return 'Ground Floor';
  if (Number.isNaN(n)) return floor;
  const suffix = n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th';
  return `${n}${suffix} Floor`;
}

export const defaultHkLabel = (room) => `${floorLabel(room.floor)} - ${room.roomNumber}`;

export const isoDate = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};

export function dateRange(start, days) {
  const out = [];
  const d = new Date(`${start}T00:00:00`);
  for (let i = 0; i < days; i++) {
    out.push(isoDate(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export function datesBetween(from, to) {
  const out = [];
  const d = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);
  while (d <= end && out.length < 731) {
    out.push(isoDate(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

// Default rate row for a plan when nothing has been saved for that date.
export function defaultRateRow(type) {
  return {
    person1: type?.baseRate ?? 0,
    person2: type?.baseRate ?? 0,
    extraBed: type?.extraBedCost ?? 0,
    child: type?.childCost ?? 0,
    stopSell: false,
  };
}

export function getRate(rates, planId, channel, date, type) {
  return rates?.[planId]?.[channel]?.[date] ?? defaultRateRow(type);
}

// Applies { [planId]: { [channel]: { [date]: row } } } patches onto the rates map.
export function mergeRates(rates, patch) {
  const next = { ...rates };
  Object.entries(patch).forEach(([planId, byChannel]) => {
    next[planId] = { ...(next[planId] || {}) };
    Object.entries(byChannel).forEach(([channel, byDate]) => {
      next[planId][channel] = { ...(next[planId][channel] || {}), ...byDate };
    });
  });
  return next;
}

export function logRateChange(action, details) {
  const logs = read('rateLogs');
  write('rateLogs', [{ id: newId('RL'), at: new Date().toISOString(), action, details }, ...logs].slice(0, 500));
}

export function logInventoryChange(action, details) {
  const logs = read('inventoryLogs');
  write('inventoryLogs', [{ id: newId('IL'), at: new Date().toISOString(), action, details }, ...logs].slice(0, 500));
}

// Renaming a room type must carry over to the rooms and rate plans that point at it.
export function saveRoomType(type) {
  const types = read('roomTypes').map(normalizeRoomType);
  const existing = types.find((t) => t.id === type.id);
  if (existing && existing.categoryName !== type.categoryName) {
    write('rooms', read('rooms').map((r) => (normalizeRoom(r).categoryName === existing.categoryName ? { ...r, categoryName: type.categoryName } : r)));
    write('ratePlans', read('ratePlans').map((p) => (p.roomTypeId === type.id ? { ...p, roomType: type.categoryName } : p)));
  }
  const next = existing ? types.map((t) => (t.id === type.id ? type : t)) : [...types, type];
  write('roomTypes', next);
  logInventoryChange(existing ? 'Room category updated' : 'Room category created', type.categoryName);
}

// ---------- seed / migration (runs once per version) ----------
const SEED_VERSION = 1;

const SEED_TYPES = [
  { id: 'RT-2BHK', categoryName: '2Bhk Apartment', baseOccupancy: 2, maxOccupancy: 3, baseRate: 3500, categoryType: 'Apartment', priority: 1 },
  { id: 'RT-4BED', categoryName: '4 Bed Room', baseOccupancy: 2, maxOccupancy: 3, baseRate: 3000, categoryType: 'Room', priority: 2 },
  { id: 'RT-STUDIO', categoryName: 'Studio Room', baseOccupancy: 2, maxOccupancy: 3, baseRate: 2000, categoryType: 'Room', priority: 3 },
];

const SEED_ROOMS = [
  ['201', '2Bhk Apartment', 'Floor 2'],
  ['202', 'Studio Room', 'Floor 2'],
  ['203', 'Studio Room', 'Floor 2'],
  ['204', 'Studio Room', 'Floor 2'],
  ['205', 'Studio Room', 'Floor 2'],
  ['206', 'Studio Room', 'Floor 2'],
  ['207', '4 Bed Room', 'Floor 2'],
  ['208', 'Studio Room', 'Floor 3'],
];

// Values from the AsiaTech "Update Category" screen.
const SEED_EXTRAS = { extraBeds: 1, extraBedCost: 500, children: 1, childCost: 500 };
const SEEDED_NAMES = SEED_TYPES.map((t) => t.categoryName);

export function seedPmsData() {
  const version = Number(localStorage.getItem('pms_seed_version') || 0);
  if (version >= SEED_VERSION) return;

  // Room types: keep what was entered, add the new fields.
  let types = read('roomTypes');
  if (!types.length) types = SEED_TYPES;
  types = types.map((t, i) => {
    const base = normalizeRoomType(t, i);
    if (SEEDED_NAMES.includes(base.categoryName)) {
      const seed = SEED_TYPES.find((s) => s.categoryName === base.categoryName);
      return {
        ...base,
        extraBeds: t.extraBeds ?? SEED_EXTRAS.extraBeds,
        extraBedCost: t.extraBedCost ?? SEED_EXTRAS.extraBedCost,
        children: t.children ?? SEED_EXTRAS.children,
        childCost: t.childCost ?? SEED_EXTRAS.childCost,
        categoryType: t.categoryType ?? seed.categoryType,
        priority: t.priority ?? seed.priority,
      };
    }
    return base;
  });

  // Rooms: keep what was entered; seed the 8 rooms only if there are none.
  let rooms = read('rooms');
  // The housekeeping page writes demo rooms ({ id, type, condition }) when storage is empty;
  // those have no roomNumber/categoryName and are not real inventory.
  const looksLikeDemo = rooms.length > 0 && rooms.every((r) => !r.roomNumber && !r.categoryName);
  if (!rooms.length || looksLikeDemo) {
    rooms = SEED_ROOMS.map(([no, cat, floor]) =>
      withHkStatus({ id: `RM-${no}`, roomNumber: no, categoryName: cat, floor, status: 'Available' }, no === '208' ? 'Dirty' : 'Clean'));
  } else {
    rooms = rooms.map((r) => {
      const n = normalizeRoom(r);
      const fresh = !r.hkStatus && !r.condition;
      // AsiaTech shows 208 as Dirty.
      return withHkStatus(n, fresh && n.roomNumber === '208' && SEEDED_NAMES.includes(n.categoryName) ? 'Dirty' : n.hkStatus);
    });
  }

  // HK labels such as "2nd Floor - 201".
  types = types.map((t) => {
    const hk = { ...t.hkNumbers };
    roomsOfType(rooms, t.categoryName).forEach((r) => { if (!hk[r.roomNumber]) hk[r.roomNumber] = defaultHkLabel(r); });
    return { ...t, hkNumbers: hk };
  });

  // Rate plans: drop plans for categories that no longer exist (the old 5), add EP per type.
  const typeById = Object.fromEntries(types.map((t) => [t.id, t]));
  const typeByName = Object.fromEntries(types.map((t) => [t.categoryName, t]));
  let plans = read('ratePlans')
    .map((p) => {
      const t = typeById[p.roomTypeId] || typeByName[p.roomType];
      return t ? { ...p, roomTypeId: t.id, roomType: t.categoryName } : null;
    })
    .filter(Boolean);
  types.forEach((t) => {
    if (!plans.some((p) => p.roomTypeId === t.id && p.rateType === 'EP')) {
      plans.push({ id: `RP-${t.id}-EP`, roomTypeId: t.id, roomType: t.categoryName, rateType: 'EP', status: 'Active', metaStatus: 'Active' });
    }
  });

  // Seasons
  let seasons = read('seasons');
  if (!seasons.length) {
    seasons = [
      { id: 'SN-NEW', name: 'New rates', status: 'Active', createdAt: new Date().toISOString() },
      { id: 'SN-CUR', name: 'Current rates', status: 'Active', createdAt: new Date().toISOString() },
    ];
  }

  write('roomTypes', types);
  write('rooms', rooms);
  write('ratePlans', plans);
  write('seasons', seasons);
  localStorage.removeItem('pms_room_categories'); // the old second category store
  localStorage.setItem('pms_seed_version', String(SEED_VERSION));
}
