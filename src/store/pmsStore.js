// Single source of truth for multi-property room, rate, booking, and operations data.
// Everything is kept in localStorage (synced with Cloudflare D1 via sync.js),
// and every page reads it through usePms() / read() scoped by the active propertyId.
import { useEffect, useState, useCallback } from 'react';

export const SKYLINE_ID = 'PROP-SKYLINE';
export const CROWN_ID = 'PROP-CROWN';

export const KEYS = {
  properties: 'pms_properties',
  users: 'pms_users',
  roles: 'pms_roles',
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
  paymentOptions: 'pms_payment_options',
  addOns: 'pms_addons',
  mlos: 'pms_mlos',
  expediaPromotions: 'pms_expedia_promotions',
  payments: 'pms_payments',
  invoices: 'pms_invoices',
  pettyCash: 'pms_petty_cash',
  moneyRequests: 'pms_money_requests',
  nightAudits: 'pms_night_audits',
  cleaningTasks: 'pms_cleaning_tasks',
  inspections: 'pms_inspections',
  lostAndFound: 'pms_lost_and_found',
  suppliers: 'pms_suppliers',
  stockMovements: 'pms_stock_movements',
  travelAgents: 'pms_travel_agents',
  heldOrders: 'pms_held_orders',
  airbnbConfig: 'pms_airbnb',
};

const SCOPED_ARRAYS = new Set([
  'roomTypes', 'rooms', 'bookings', 'posOrders', 'ratePlans', 'seasons',
  'discounts', 'otaDiscounts', 'linkedRates', 'rateLogs', 'inventoryLogs',
  'whatsappLogs', 'guests', 'menuItems', 'inventory', 'serviceRequests',
  'maintenance', 'activityLogs', 'campaigns', 'paymentOptions', 'addOns',
  'mlos', 'expediaPromotions', 'payments', 'invoices', 'pettyCash',
  'moneyRequests', 'nightAudits', 'cleaningTasks', 'inspections',
  'lostAndFound', 'suppliers', 'stockMovements', 'travelAgents', 'heldOrders',
]);

const SCOPED_OBJECTS = new Set([
  'oneClickConfig', 'discountSettings', 'pms_services', 'airbnbConfig',
]);

export const BOOKING_STATUSES = [
  'Confirmed',
  'Modified',
  'Cancelled',
  'Booking On Hold',
  'Checked-In',
  'Checked-Out',
  'Unpaid',
  'No-Show',
  'Suspense',
];

export const PAYMENT_TYPES = [
  'Prepaid',
  'Pay at Hotel',
  'Partially Paid',
  'Bill To Company',
];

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
export const PROPERTY_EVENT = 'pms-property-change';
const ACTIVE_PROP_PREFIX = 'pms_active_property';

// ---------- low-level raw access (unfiltered) ----------
function defaultFor(name) {
  return ['rates', 'oneClickConfig', 'discountSettings', 'pms_services', 'airbnbConfig'].includes(name) ? {} : [];
}

export function readRaw(name) {
  const key = KEYS[name] || name;
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return defaultFor(name);
    return JSON.parse(raw) ?? defaultFor(name);
  } catch {
    return defaultFor(name);
  }
}

export function writeRaw(name, value) {
  const key = KEYS[name] || name;
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { key } }));
}

// ---------- user & active property ----------
function currentAuthUser() {
  try {
    return JSON.parse(localStorage.getItem('user')) || null;
  } catch {
    return null;
  }
}

function currentUserKey() {
  const u = currentAuthUser();
  return u?.id || u?.email || 'anon';
}

export function isAdminUser(user = currentAuthUser()) {
  if (!user) return true; // before login / guest portal fallback
  const role = String(user.role || '').toLowerCase();
  if (role.includes('admin') || role.includes('super') || role.includes('owner')) return true;
  const users = readRaw('users');
  const match = Array.isArray(users) ? users.find((x) => x.email && user.email && x.email.toLowerCase() === user.email.toLowerCase()) : null;
  if (match) {
    const mRole = String(match.role || '').toLowerCase();
    if (mRole.includes('admin') || mRole.includes('super') || mRole.includes('owner')) return true;
    if (Array.isArray(match.propertyIds) && match.propertyIds.includes('*')) return true;
    return false;
  }
  return Array.isArray(user.propertyIds) ? user.propertyIds.includes('*') : true;
}

export function getUserPropertyIds(user = currentAuthUser()) {
  if (!user || isAdminUser(user)) return ['*'];
  const users = readRaw('users');
  const match = Array.isArray(users) ? users.find((x) => x.email && user.email && x.email.toLowerCase() === user.email.toLowerCase()) : null;
  if (match && Array.isArray(match.propertyIds)) return match.propertyIds;
  if (Array.isArray(user.propertyIds)) return user.propertyIds;
  return [SKYLINE_ID];
}

// Module privileges set on the In-House Users page. A module is allowed unless it was
// switched off for this user; admins and users without a PMS user record keep full access.
export const PRIVILEGE_MODULES = [
  'Front Desk', 'Bookings', 'Guests & Marketing', 'Room Management', 'Rate Management',
  'Housekeeping', 'Hotel Details', 'Dining / POS', 'Financial', 'Reports', 'User Management',
];
// Sidebar group label -> privilege module.
export const MODULE_OF_NAV_GROUP = {
  'FRONT DESK': 'Front Desk',
  BOOKINGS: 'Bookings',
  'GUESTS & MARKETING': 'Guests & Marketing',
  'GUEST EXPERIENCE': 'Guests & Marketing',
  'ROOM MANAGEMENT': 'Room Management',
  'RATE MANAGEMENT': 'Rate Management',
  HOUSEKEEPING: 'Housekeeping',
  'STAFF APPS': 'Housekeeping',
  'HOTEL DETAILS': 'Hotel Details',
  'DINING & AMENITIES': 'Dining / POS',
  INVENTORY: 'Dining / POS',
  FINANCIAL: 'Financial',
  REPORTS: 'Reports',
  'USER MANAGEMENT': 'User Management',
  MANAGEMENT: 'User Management',
};

export function canAccessModule(mod, user = currentAuthUser()) {
  if (!mod || !user || isAdminUser(user)) return true;
  const users = readRaw('users');
  const match = Array.isArray(users) ? users.find((x) => x.email && user.email && x.email.toLowerCase() === user.email.toLowerCase()) : null;
  return !(match?.privileges && match.privileges[mod] === false);
}

export function getAllProperties() {
  const list = readRaw('properties');
  return Array.isArray(list) ? list : [];
}

export function getAccessibleProperties(includeInactive = false) {
  const all = getAllProperties();
  const active = includeInactive ? all : all.filter((p) => p.status !== 'Inactive');
  const allowed = getUserPropertyIds();
  if (allowed.includes('*')) return active;
  return active.filter((p) => allowed.includes(p.id));
}

export function getActivePropertyId() {
  const userKey = `${ACTIVE_PROP_PREFIX}_${currentUserKey()}`;
  const stored = localStorage.getItem(userKey) || localStorage.getItem(ACTIVE_PROP_PREFIX);
  const accessible = getAccessibleProperties();
  if (stored && accessible.some((p) => p.id === stored)) return stored;
  return accessible[0]?.id || getAllProperties()[0]?.id || SKYLINE_ID;
}

export function setActivePropertyId(id) {
  const userKey = `${ACTIVE_PROP_PREFIX}_${currentUserKey()}`;
  localStorage.setItem(userKey, id);
  localStorage.setItem(ACTIVE_PROP_PREFIX, id);
  window.dispatchEvent(new CustomEvent(PROPERTY_EVENT, { detail: { propertyId: id } }));
}

export function getActiveProperty() {
  const id = getActivePropertyId();
  return getAllProperties().find((p) => p.id === id) || getAllProperties()[0] || {
    id: SKYLINE_ID,
    name: 'Hotel Skyline Natekal',
    code: 'SKY',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    status: 'Active',
  };
}

export function useActiveProperty() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    const onStore = (e) => {
      const k = e.detail?.key ?? e.key;
      if (!k || k === KEYS.properties || k === KEYS.users || k === 'user' || k.startsWith(ACTIVE_PROP_PREFIX)) bump();
    };
    window.addEventListener(PROPERTY_EVENT, bump);
    window.addEventListener(EVENT, onStore);
    window.addEventListener('storage', onStore);
    return () => {
      window.removeEventListener(PROPERTY_EVENT, bump);
      window.removeEventListener(EVENT, onStore);
      window.removeEventListener('storage', onStore);
    };
  }, []);

  void tick;
  const property = getActiveProperty();
  const properties = getAccessibleProperties(false);
  const allProperties = getAllProperties();
  const setActiveProperty = useCallback((id) => setActivePropertyId(id), []);
  return { property, propertyId: property.id, properties, allProperties, setActiveProperty };
}

// ---------- property-scoped read / write ----------
// A per-hotel object is keyed by property ids ("PROP-..."); older data is one flat object.
function isScopedObject(obj) {
  const keys = Object.keys(obj || {});
  return keys.length > 0 && keys.every((k) => k.startsWith('PROP-'));
}

export function read(name, propId = getActivePropertyId()) {
  const raw = readRaw(name);
  if (SCOPED_ARRAYS.has(name)) {
    const arr = Array.isArray(raw) ? raw : [];
    return arr.filter((r) => (r?.propertyId || SKYLINE_ID) === propId);
  }
  if (SCOPED_OBJECTS.has(name)) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    if (!isScopedObject(raw)) return propId === SKYLINE_ID ? raw : {}; // not migrated yet: Skyline's
    return raw[propId] || {};
  }
  if (name === 'rates') {
    const planIds = new Set(read('ratePlans', propId).map((p) => p.id));
    const out = {};
    if (raw && typeof raw === 'object') {
      for (const [pid, val] of Object.entries(raw)) {
        if (planIds.has(pid)) out[pid] = val;
      }
    }
    return out;
  }
  return raw;
}

export function write(name, value, propId = getActivePropertyId()) {
  if (SCOPED_ARRAYS.has(name)) {
    const all = readRaw(name);
    const others = (Array.isArray(all) ? all : []).filter((r) => (r?.propertyId || SKYLINE_ID) !== propId);
    const stamped = (Array.isArray(value) ? value : []).map((r) => (r && typeof r === 'object' ? { ...r, propertyId: propId } : r));
    writeRaw(name, [...others, ...stamped]);
    return;
  }
  if (SCOPED_OBJECTS.has(name)) {
    const all = readRaw(name);
    let base = all && typeof all === 'object' && !Array.isArray(all) ? all : {};
    if (!isScopedObject(base)) base = Object.keys(base).length ? { [SKYLINE_ID]: base } : {};
    writeRaw(name, { ...base, [propId]: value });
    return;
  }
  if (name === 'rates') {
    const all = readRaw('rates');
    const base = all && typeof all === 'object' ? { ...all } : {};
    const propPlanIds = new Set(read('ratePlans', propId).map((p) => p.id));
    // Remove old entries for this property's plans, then merge new ones
    for (const pid of propPlanIds) delete base[pid];
    if (value && typeof value === 'object') {
      for (const [pid, val] of Object.entries(value)) {
        base[pid] = val;
      }
    }
    writeRaw('rates', base);
    return;
  }
  writeRaw(name, value);
}

// Room ids must be unique across hotels (each room is its own row on the server).
// Hotel Skyline Natekal keeps its original "RM-<number>" ids; other hotels get
// "RM-<HOTEL>-<number>", e.g. RM-CROWN-201.
export function roomIdFor(propertyId, roomNumber) {
  const no = String(roomNumber).trim().replace(/[^A-Za-z0-9_-]/g, '-');
  if (!propertyId || propertyId === SKYLINE_ID) return `RM-${no}`;
  return `RM-${String(propertyId).replace(/^PROP-/, '').replace(/[^A-Za-z0-9_-]/g, '-')}-${no}`;
}

export const newId = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

// React hook: [value, setValue]. Re-renders when any page writes the same key
// OR when the active property changes.
export function usePms(name) {
  const [value, setValue] = useState(() => normalize(name, read(name)));
  useEffect(() => {
    const key = KEYS[name] || name;
    const refresh = () => setValue(normalize(name, read(name)));
    const sync = (e) => {
      const changed = e.detail?.key ?? e.key;
      if (changed === key || (name === 'rates' && changed === KEYS.ratePlans)) refresh();
    };
    window.addEventListener(EVENT, sync);
    window.addEventListener(PROPERTY_EVENT, refresh);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener(PROPERTY_EVENT, refresh);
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
    ...t,
    id: t.id || `RT-${i + 1}`,
    propertyId: t.propertyId || SKYLINE_ID,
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
    id: r.id || roomIdFor(r.propertyId || SKYLINE_ID, r.roomNumber),
    propertyId: r.propertyId || SKYLINE_ID,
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

// Why a stay can't be booked under the active hotel's MLOS / Stop Sell rules, or null.
export function stayRestriction(categoryId, checkIn, checkOut) {
  if (!checkIn || !checkOut || checkOut <= checkIn) return null;
  const rules = (read('mlos') || []).filter((r) => r && (r.categoryId === 'ALL' || r.categoryId === categoryId));
  const nights = Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000);
  for (let d = new Date(checkIn); isoDate(d) < checkOut; d.setDate(d.getDate() + 1)) {
    const day = isoDate(d);
    const stop = rules.find((r) => r.type === 'Stop Sell' && r.from <= day && day <= r.to);
    if (stop) return `Stop sell is on for ${day}${stop.note ? ` (${stop.note})` : ''}.`;
  }
  const min = Math.max(0, ...rules.filter((r) => r.type === 'MLOS' && r.from <= checkIn && checkIn <= r.to).map((r) => r.minNights || 1));
  if (nights < min) return `Arrivals on ${checkIn} need at least ${min} nights (this stay is ${nights}).`;
  return null;
}

export function logRateChange(action, details) {
  const logs = read('rateLogs');
  write('rateLogs', [{ id: newId('RL'), at: new Date().toISOString(), action, details }, ...logs].slice(0, 500));
}

export function logInventoryChange(action, details) {
  const logs = read('inventoryLogs');
  write('inventoryLogs', [{ id: newId('IL'), at: new Date().toISOString(), action, details }, ...logs].slice(0, 500));
}

// Renaming a room type must carry over to the rooms and rate plans that point at it (within the active property).
export function saveRoomType(type) {
  const propId = getActivePropertyId();
  const types = read('roomTypes', propId).map(normalizeRoomType);
  const existing = types.find((t) => t.id === type.id);
  if (existing && existing.categoryName !== type.categoryName) {
    write('rooms', read('rooms', propId).map((r) => (normalizeRoom(r).categoryName === existing.categoryName ? { ...r, categoryName: type.categoryName } : r)), propId);
    write('ratePlans', read('ratePlans', propId).map((p) => (p.roomTypeId === type.id ? { ...p, roomType: type.categoryName } : p)), propId);
  }
  const stamped = { ...type, propertyId: propId };
  const next = existing ? types.map((t) => (t.id === stamped.id ? stamped : t)) : [...types, stamped];
  write('roomTypes', next, propId);
  logInventoryChange(existing ? 'Room category updated' : 'Room category created', stamped.categoryName);
}

// ---------- seed / migration (idempotent, safe to run twice) ----------
const SEED_VERSION = 2;

const DEFAULT_PROPERTIES = [
  {
    id: SKYLINE_ID,
    name: 'Hotel Skyline Natekal',
    code: 'SKY',
    address: 'Natekal, Mangalore',
    city: 'Mangalore',
    state: 'Karnataka',
    phone: '',
    email: '',
    gstin: '',
    checkInTime: '12:00',
    checkOutTime: '11:00',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    logo: '',
    status: 'Active',
  },
  {
    id: CROWN_ID,
    name: 'Crown Regency',
    code: 'CRN',
    address: '',
    city: '',
    state: '',
    phone: '',
    email: '',
    gstin: '',
    checkInTime: '12:00',
    checkOutTime: '11:00',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    logo: '',
    status: 'Active',
  },
];

const SKYLINE_TYPES = [
  { id: 'RT-2BHK', categoryName: '2Bhk Apartment', baseOccupancy: 2, maxOccupancy: 3, baseRate: 3500, categoryType: 'Apartment', priority: 1 },
  { id: 'RT-4BED', categoryName: '4 Bed Room', baseOccupancy: 2, maxOccupancy: 3, baseRate: 3000, categoryType: 'Room', priority: 2 },
  { id: 'RT-STUDIO', categoryName: 'Studio Room', baseOccupancy: 2, maxOccupancy: 3, baseRate: 2000, categoryType: 'Room', priority: 3 },
];

const SKYLINE_ROOMS = [
  ['201', '2Bhk Apartment', 'Floor 2'],
  ['202', 'Studio Room', 'Floor 2'],
  ['203', 'Studio Room', 'Floor 2'],
  ['204', 'Studio Room', 'Floor 2'],
  ['205', 'Studio Room', 'Floor 2'],
  ['206', 'Studio Room', 'Floor 2'],
  ['207', '4 Bed Room', 'Floor 2'],
  ['208', 'Studio Room', 'Floor 3'],
];

const SKYLINE_EXTRAS = { extraBeds: 1, extraBedCost: 500, children: 1, childCost: 500 };
const SKYLINE_NAMES = SKYLINE_TYPES.map((t) => t.categoryName);

const CROWN_TYPES = [
  { id: 'RT-CRN-KING', categoryName: 'Classic King Room', baseOccupancy: 2, maxOccupancy: 3, extraBeds: 1, extraBedCost: 0, children: 1, childCost: 0, baseRate: 9000, categoryType: 'Room', priority: 1 },
  { id: 'RT-CRN-EXEC', categoryName: 'Executive Suite – 3 Bed (AC)', baseOccupancy: 2, maxOccupancy: 3, extraBeds: 1, extraBedCost: 0, children: 1, childCost: 0, baseRate: 9000, categoryType: 'Suite', priority: 2 },
  { id: 'RT-CRN-FAM', categoryName: 'Family Suite – 4 Bed (AC)', baseOccupancy: 2, maxOccupancy: 3, extraBeds: 1, extraBedCost: 0, children: 1, childCost: 0, baseRate: 9000, categoryType: 'Suite', priority: 3 },
  { id: 'RT-CRN-PREM', categoryName: 'Premium King Suite with Balcony (AC)', baseOccupancy: 2, maxOccupancy: 3, extraBeds: 1, extraBedCost: 0, children: 1, childCost: 0, baseRate: 9000, categoryType: 'Suite', priority: 4 },
  { id: 'RT-CRN-DLX', categoryName: 'Deluxe Comfort Room', baseOccupancy: 2, maxOccupancy: 3, extraBeds: 1, extraBedCost: 0, children: 1, childCost: 0, baseRate: 12000, categoryType: 'Room', priority: 5 },
];

// Before sync starts: fill this browser so pages have data while it loads.
// The server's copy then replaces anything it already has, and migrateSharedData()
// runs again on the synced data (see main.jsx), so the result reaches every device.
export function seedPmsData() {
  const version = Number(localStorage.getItem('pms_seed_version') || 0);
  if (version >= SEED_VERSION) return;
  ensureDefaults({ markCrownSeeded: false });
  localStorage.removeItem('pms_room_categories');
  localStorage.setItem('pms_seed_version', String(SEED_VERSION));
}

// After every first sync: migrate the shared data (idempotent; writes only what changes).
export function migrateSharedData() {
  ensureDefaults({ markCrownSeeded: true });
}

function ensureDefaults({ markCrownSeeded }) {
  // 1. Ensure properties exist (Skyline + Crown Regency) without overwriting user edits.
  const existingProps = getAllProperties();
  const propMap = new Map(existingProps.map((p) => [p.id, p]));
  let addedProp = false;
  for (const def of DEFAULT_PROPERTIES) {
    if (!propMap.has(def.id)) { propMap.set(def.id, def); addedProp = true; }
  }
  if (addedProp) writeRaw('properties', Array.from(propMap.values()));

  // 2. Migrate all existing unstamped records to Hotel Skyline Natekal (PROP-SKYLINE).
  for (const name of SCOPED_ARRAYS) {
    const raw = readRaw(name);
    if (Array.isArray(raw) && raw.length > 0) {
      let changed = false;
      const migrated = raw.map((r) => {
        if (r && typeof r === 'object' && !r.propertyId) {
          changed = true;
          return { ...r, propertyId: SKYLINE_ID };
        }
        return r;
      });
      if (changed) writeRaw(name, migrated);
    }
  }
  for (const name of SCOPED_OBJECTS) {
    const raw = readRaw(name);
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      const keys = Object.keys(raw);
      if (keys.length && !isScopedObject(raw)) {
        writeRaw(name, { [SKYLINE_ID]: raw });
      }
    }
  }

  // 3. Ensure Skyline's 3 room types, 8 rooms, EP plans, and seasons exist (never overwrite existing!).
  let skyTypes = read('roomTypes', SKYLINE_ID);
  if (!skyTypes.length) skyTypes = SKYLINE_TYPES;
  skyTypes = skyTypes.map((t, i) => {
    const base = normalizeRoomType({ ...t, propertyId: SKYLINE_ID }, i);
    if (SKYLINE_NAMES.includes(base.categoryName)) {
      const seed = SKYLINE_TYPES.find((s) => s.categoryName === base.categoryName);
      return {
        ...base,
        extraBeds: t.extraBeds ?? SKYLINE_EXTRAS.extraBeds,
        extraBedCost: t.extraBedCost ?? SKYLINE_EXTRAS.extraBedCost,
        children: t.children ?? SKYLINE_EXTRAS.children,
        childCost: t.childCost ?? SKYLINE_EXTRAS.childCost,
        categoryType: t.categoryType ?? seed.categoryType,
        priority: t.priority ?? seed.priority,
      };
    }
    return base;
  });

  let skyRooms = read('rooms', SKYLINE_ID);
  const looksLikeDemo = skyRooms.length > 0 && skyRooms.every((r) => !r.roomNumber && !r.categoryName);
  if (!skyRooms.length || looksLikeDemo) {
    skyRooms = SKYLINE_ROOMS.map(([no, cat, floor]) =>
      withHkStatus({ id: `RM-${no}`, propertyId: SKYLINE_ID, roomNumber: no, categoryName: cat, floor, status: 'Available' }, no === '208' ? 'Dirty' : 'Clean'));
  } else {
    skyRooms = skyRooms.map((r) => {
      const n = normalizeRoom({ ...r, propertyId: SKYLINE_ID });
      const fresh = !r.hkStatus && !r.condition;
      return withHkStatus(n, fresh && n.roomNumber === '208' && SKYLINE_NAMES.includes(n.categoryName) ? 'Dirty' : n.hkStatus);
    });
  }

  skyTypes = skyTypes.map((t) => {
    const hk = { ...t.hkNumbers };
    roomsOfType(skyRooms, t.categoryName).forEach((r) => { if (!hk[r.roomNumber]) hk[r.roomNumber] = defaultHkLabel(r); });
    return { ...t, hkNumbers: hk };
  });

  const skyTypeById = Object.fromEntries(skyTypes.map((t) => [t.id, t]));
  const skyTypeByName = Object.fromEntries(skyTypes.map((t) => [t.categoryName, t]));
  let skyPlans = read('ratePlans', SKYLINE_ID)
    .map((p) => {
      const t = skyTypeById[p.roomTypeId] || skyTypeByName[p.roomType];
      return t ? { ...p, propertyId: SKYLINE_ID, roomTypeId: t.id, roomType: t.categoryName } : null;
    })
    .filter(Boolean);
  skyTypes.forEach((t) => {
    if (!skyPlans.some((p) => p.roomTypeId === t.id && p.rateType === 'EP')) {
      skyPlans.push({ id: `RP-${t.id}-EP`, propertyId: SKYLINE_ID, roomTypeId: t.id, roomType: t.categoryName, rateType: 'EP', status: 'Active', metaStatus: 'Active' });
    }
  });

  let skySeasons = read('seasons', SKYLINE_ID);
  if (!skySeasons.length) {
    skySeasons = [
      { id: 'SN-NEW', propertyId: SKYLINE_ID, name: 'New rates', status: 'Active', createdAt: new Date().toISOString() },
      { id: 'SN-CUR', propertyId: SKYLINE_ID, name: 'Current rates', status: 'Active', createdAt: new Date().toISOString() },
    ];
  }

  write('roomTypes', skyTypes, SKYLINE_ID);
  write('rooms', skyRooms, SKYLINE_ID);
  write('ratePlans', skyPlans, SKYLINE_ID);
  write('seasons', skySeasons, SKYLINE_ID);

  // 4. Seed Crown Regency's 5 categories + EP rate plans (leave rooms, seasons, discounts, bookings empty).
  // Seeded once for all devices: the flag lives on the synced Crown property, so
  // deleting Crown's categories later doesn't bring them back.
  const crownProp = getAllProperties().find((p) => p.id === CROWN_ID);
  if (crownProp && !crownProp.defaultsSeeded && !read('roomTypes', CROWN_ID).length) {
    const crownTypes = CROWN_TYPES.map((t, i) => normalizeRoomType({ ...t, propertyId: CROWN_ID }, i));
    const crownPlans = crownTypes.map((t) => ({
      id: `RP-${t.id}-EP`,
      propertyId: CROWN_ID,
      roomTypeId: t.id,
      roomType: t.categoryName,
      rateType: 'EP',
      status: 'Active',
      metaStatus: 'Active',
    }));
    write('roomTypes', crownTypes, CROWN_ID);
    write('ratePlans', crownPlans, CROWN_ID);
  }
  if (markCrownSeeded && crownProp && !crownProp.defaultsSeeded && read('roomTypes', CROWN_ID).length) {
    writeRaw('properties', getAllProperties().map((p) => (p.id === CROWN_ID ? { ...p, defaultsSeeded: true } : p)));
  }
}
