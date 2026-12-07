'use strict';
/* =========================================================
   Sam Winkler Fotografie – Organisations-App
   Alle Daten liegen lokal im Browser (localStorage).
   ========================================================= */

const KEY = 'swf-orga-v1';

/* ---------- Konfiguration ---------- */
const TAGS = [
  { id: 'shooting', name: 'Shooting',          emoji: '📸', c: '#5B6CD9', bg: '#EEF0FC' },
  { id: 'vorort',   name: 'Shooting vor Ort',  emoji: '📍', c: '#3F9A5A', bg: '#EDF7EF' },
  { id: 'edit',     name: 'Bildbearbeitung',   emoji: '🖥️', c: '#8A63D2', bg: '#F3EFFB' },
  { id: 'portrait', name: 'Portrait',          emoji: '🧑', c: '#D2607A', bg: '#FCEFF2' },
  { id: 'tiere',    name: 'Tiere',             emoji: '🐾', c: '#C97A2E', bg: '#FBF2E8' },
  { id: 'hochzeit', name: 'Hochzeit',          emoji: '💍', c: '#C0559A', bg: '#FAEEF6' },
  { id: 'werbung',  name: 'Werbeshooting',     emoji: '📣', c: '#B08A12', bg: '#FBF6E3' },
  { id: 'standort', name: 'Standortshooting',  emoji: '🏞️', c: '#2E8BC0', bg: '#EAF4FA' },
  { id: 'event',    name: 'Event',             emoji: '🎉', c: '#16948A', bg: '#E8F6F4' },
  { id: 'produkt',  name: 'Produkt',           emoji: '📦', c: '#7A746B', bg: '#F3F1EE' },
  { id: 'reel',     name: 'Reel / Video',      emoji: '🎬', c: '#D2553F', bg: '#FCEFEC' },
  { id: 'fotobuch', name: 'Fotobuch',          emoji: '📖', c: '#9A6B3C', bg: '#F7F0E8' },
  { id: 'website',  name: 'Website',           emoji: '🌐', c: '#2A8C9E', bg: '#E7F5F7' },
  { id: 'orga',     name: 'Organisatorisches', emoji: '🗂️', c: '#5E7389', bg: '#EEF2F6' },
  { id: 'fahrt',    name: 'Mit Fahrt',         emoji: '🚗', c: '#6F7F2A', bg: '#F3F6E6' },
];
const DEFAULT_TAG = { id: '', name: 'Termin', emoji: '🗓️', c: '#6E6E73', bg: '#F2F2F4' };

const PACK_GROUPS = ['Kameras', 'Objektive', 'Strom & Speicher', 'Zubehör'];
const PACK_DEFAULT = [
  ['Nikon Z6ii', 'Kameras'], ['Nikon D850', 'Kameras'],
  ['Nikkor Z 24-70mm f2.8', 'Objektive'], ['Nikon 70-300mm f4', 'Objektive'],
  ['Nikon 50mm f1.8', 'Objektive'], ['Nikon 14-28mm f2.8', 'Objektive'],
  ['3x Akku', 'Strom & Speicher'], ['Akkuladegerät', 'Strom & Speicher'], ['Speicherkarten Magazin', 'Strom & Speicher'],
  ['Aufsteckblitz', 'Zubehör'], ['Stativ', 'Zubehör'], ['Drohne', 'Zubehör'],
];

const STAGES = [
  { id: 'aufnahme',          name: 'Aufnahme',         emoji: '🎬', c: '#5B6CD9', bg: '#EEF0FC', dateKey: 'recordDate',  dateLabel: 'Aufnahme am' },
  { id: 'schnitt',           name: 'Videoschnitt',     emoji: '✂️', c: '#C97A2E', bg: '#FBF2E8', dateKey: 'editDate',    dateLabel: 'Schnitt fertig bis' },
  { id: 'veroeffentlichung', name: 'Veröffentlichung', emoji: '🚀', c: '#C0559A', bg: '#FAEEF6', dateKey: 'publishDate', dateLabel: 'Online am' },
  { id: 'done',              name: 'Online',           emoji: '✅', c: '#3F9A5A', bg: '#EDF7EF', dateKey: 'publishDate', dateLabel: 'Online seit' },
];

const REEL_EV_STAGES = STAGES.slice(0, 3);
const REEL_EV_TITLE = { aufnahme: 'Reel-Aufnahme', schnitt: 'Videoschnitt', veroeffentlichung: 'Veröffentlichung' };
const reelEvents = (rid) => DB.events.filter((e) => e.reelId && e.reelId === rid).sort((a, b) => parse(a.start) - parse(b.start));

const NOTE_CATS = [
  { id: 'shooting',  name: 'Shooting',        emoji: '📸' },
  { id: 'edit',      name: 'Bildbearbeitung', emoji: '🖥️' },
  { id: 'wunsch',    name: 'Kundenwunsch',    emoji: '💬' },
  { id: 'allgemein', name: 'Allgemein',       emoji: '📝' },
];

const INTERVALS = {
  monthly:   { name: 'monatlich',       m: 1 },
  quarterly: { name: 'vierteljährlich', m: 3 },
  yearly:    { name: 'jährlich',        m: 12 },
  once:      { name: 'einmalig',        m: 0 },
};
const FIN_KINDS = { tax: { name: 'Steuer', emoji: '🧾' }, sub: { name: 'Abo', emoji: '🔁' }, other: { name: 'Sonstiges', emoji: '💳' } };

let svgUid = 0;
const PLATFORMS = {
  youtube: { name: 'YouTube', svg: () => `<svg viewBox="0 0 24 24" class="app-ico"><rect width="24" height="24" rx="5.5" fill="#fff"/><rect x="3.4" y="6.4" width="17.2" height="11.6" rx="3.4" fill="#FF0000"/><path d="M10.2 9.35v5.7l4.95-2.85z" fill="#fff"/></svg>` },
  instagram: { name: 'Instagram', svg: () => { const id = 'ig' + (++svgUid); return `<svg viewBox="0 0 24 24" class="app-ico"><defs><radialGradient id="${id}" cx="0.28" cy="1.05" r="1.25"><stop offset="0" stop-color="#FFD776"/><stop offset=".12" stop-color="#FDCB52"/><stop offset=".5" stop-color="#F23F5C"/><stop offset=".78" stop-color="#C837AB"/><stop offset="1" stop-color="#6A3BD8"/></radialGradient></defs><rect width="24" height="24" rx="5.5" fill="url(#${id})"/><rect x="5.6" y="5.6" width="12.8" height="12.8" rx="3.9" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="12" r="3.05" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="15.85" cy="8.15" r=".95" fill="#fff"/></svg>`; } },
  tiktok: { name: 'TikTok', svg: () => { const note = (c, t) => `<g transform="translate(${t})" stroke="${c}"><path d="M13.3 5.4v9.3a2.8 2.8 0 1 1-2.8-2.8"/><path d="M13.3 5.4c.35 1.9 1.6 3.25 3.55 3.45"/></g>`; return `<svg viewBox="0 0 24 24" class="app-ico"><rect width="24" height="24" rx="5.5" fill="#111"/><g fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${note('#25F4EE', '-0.65,-0.55')}${note('#FE2C55', '0.65,0.55')}${note('#fff', '0,0')}</g></svg>`; } },
  canva: { name: 'Canva', svg: () => { const id = 'cv' + (++svgUid); return `<svg viewBox="0 0 24 24" class="app-ico"><defs><linearGradient id="${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#00C4CC"/><stop offset=".55" stop-color="#5A4FF0"/><stop offset="1" stop-color="#8B3DFF"/></linearGradient></defs><rect width="24" height="24" rx="5.5" fill="url(#${id})"/><text x="12.2" y="16.6" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="700" font-size="13.5" fill="#fff">C</text></svg>`; } },
};

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  checklist: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3.5 6 1.6 1.6L8 4.7M3.5 12l1.6 1.6L8 10.7M3.5 18l1.6 1.6L8 16.7"/>',
  video: '<rect x="2.5" y="5.5" width="13.5" height="13" rx="3"/><path d="m16 10.2 5.5-3.2v10l-5.5-3.2"/>',
  note: '<path d="M6 3h9l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M8.5 13h7M8.5 17h5"/>',
  euro: '<path d="M18 6.6A7.2 7.2 0 1 0 18 17.4"/><path d="M4 10h9.5M4 14h9.5"/>',
  sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  route: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
};
const icon = (name, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

const NAV = [
  { id: 'home',      name: 'Start',     icon: 'home' },
  { id: 'termine',   name: 'Termine',   icon: 'calendar' },
  { id: 'packliste', name: 'Packliste', icon: 'checklist' },
  { id: 'reels',     name: 'Reels',     icon: 'video' },
  { id: 'notizen',   name: 'Notizen',   icon: 'note' },
  { id: 'finanzen',  name: 'Finanzen',  icon: 'euro' },
];

/* ---------- Helfer ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);
const pad = (n) => String(n).padStart(2, '0');
const toLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const toDateStr = (d) => toLocal(d).slice(0, 10);
function parse(s) {
  if (!s) return null;
  const [dp, tp = '00:00'] = String(s).split('T');
  const [y, m, d] = dp.split('-').map(Number);
  const [h, mi] = tp.split(':').map(Number);
  return new Date(y, m - 1, d, h || 0, mi || 0);
}
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const startOfWeek = (d) => { const x = startOfDay(d); return addDays(x, -((x.getDay() + 6) % 7)); };
const sameDay = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const fmt = (d, o) => d.toLocaleDateString('de-DE', o);
const fmtTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const dayDiff = (d) => Math.round((startOfDay(d) - startOfDay(new Date())) / 864e5);
const money = (n) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n || 0);
const isMobile = () => window.matchMedia('(max-width: 860px)').matches;
const tagById = (id) => TAGS.find((t) => t.id === id);
// „Mit Fahrt“ ist ein Zusatz – Farbe kommt von der eigentlichen Art des Termins
const mainTag = (e) => { const t = e.tags || []; return tagById(t.find((x) => x !== 'fahrt') || t[0]) || DEFAULT_TAG; };
const tagVars = (t) => `--tc:${t.c};--tb:${t.bg}`;
const mapsUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const routeUrl = (q) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
const embedUrl = (q) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=14&output=embed`;

function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - y0) / 864e5 + 1) / 7);
}
function inDays(n) {
  if (n === 0) return 'heute';
  if (n === 1) return 'morgen';
  if (n === -1) return 'gestern';
  if (n < 0) return `vor ${-n} Tagen`;
  return `in ${n} Tagen`;
}
function relDay(d) {
  const n = dayDiff(d);
  if (n === 0) return 'Heute';
  if (n === 1) return 'Morgen';
  if (n === -1) return 'Gestern';
  if (n > 1 && n < 7) return fmt(d, { weekday: 'long' });
  return fmt(d, { weekday: 'short', day: 'numeric', month: 'short' });
}
function dayHeadHtml(d) {
  const r = relDay(d);
  return `<strong>${r}</strong>${/\d/.test(r) ? '' : `<span class="muted">${fmt(d, { day: 'numeric', month: 'long' })}</span>`}`;
}
function addMonths(dateStr, n) {
  const d = parse(dateStr);
  const day = d.getDate();
  const x = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
  x.setDate(Math.min(day, last));
  return toDateStr(x);
}
function parseAmount(s) {
  s = String(s ?? '').trim().replace(/[€\s]/g, '');
  if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(s);
  return isNaN(n) ? null : n;
}
function nextVatDue(interval) {
  const t = startOfDay(new Date());
  for (let i = 0; i < 15; i++) {
    const d = new Date(t.getFullYear(), t.getMonth() + i, 10);
    if (d < t) continue;
    if (interval === 'quarterly' && ![0, 3, 6, 9].includes(d.getMonth())) continue;
    return toDateStr(d);
  }
  return toDateStr(t);
}
function durLabel(e) {
  const m = Math.round((parse(e.end) - parse(e.start)) / 6e4);
  if (m <= 0) return '';
  const h = Math.floor(m / 60), mi = m % 60;
  return [h ? `${h} Std.` : '', mi ? `${mi} Min.` : ''].filter(Boolean).join(' ');
}
function rangeLabel(e) {
  const s = parse(e.start), en = parse(e.end);
  if (e.allDay) return sameDay(s, en) ? 'Ganztägig' : `${fmt(s, { day: 'numeric', month: 'short' })} – ${fmt(en, { day: 'numeric', month: 'short' })}`;
  if (sameDay(s, en)) return `${fmtTime(s)} – ${fmtTime(en)}`;
  return `${fmt(s, { day: 'numeric', month: 'short' })}, ${fmtTime(s)} – ${fmt(en, { day: 'numeric', month: 'short' })}, ${fmtTime(en)}`;
}

/* ---------- Daten ---------- */
function defaults() {
  return {
    version: 1,
    events: [],
    notes: [],
    reels: [],
    // feste IDs, damit sich die Startdaten auf mehreren Geräten nicht verdoppeln
    packing: PACK_DEFAULT.map(([name, group], i) => ({ id: 'pack-' + i, name, group, checked: false })),
    finance: [
      { id: 'fin-vat', name: 'Umsatzsteuer-Voranmeldung', kind: 'tax', amount: null, interval: 'quarterly', nextDue: nextVatDue('quarterly'), remind: 5, note: '', history: [] },
      { id: 'fin-picdrop', name: 'Picdrop', kind: 'sub', amount: null, interval: 'monthly', nextDue: '', remind: 3, note: '', history: [] },
      { id: 'fin-adobe', name: 'Adobe', kind: 'sub', amount: null, interval: 'monthly', nextDue: '', remind: 3, note: '', history: [] },
      { id: 'fin-claude', name: 'Claude', kind: 'sub', amount: null, interval: 'monthly', nextDue: '', remind: 3, note: '', history: [] },
    ],
    deleted: {},
  };
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw);
      const def = defaults();
      for (const k of COLLS) if (!Array.isArray(d[k])) d[k] = def[k];
      if (!d.deleted || typeof d.deleted !== 'object') d.deleted = {};
      return d;
    }
  } catch (e) { /* ignore */ }
  const d = defaults();
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* ignore */ }
  return d;
}
const COLLS = ['events', 'notes', 'reels', 'packing', 'finance'];
let DB = load();

/* ---------- Änderungs-Stempel (für die Synchronisierung) ----------
   Jeder Eintrag bekommt beim Ändern einen Zeitstempel _u.
   Gelöschte Einträge landen in DB.deleted (id → Zeit). */
let SNAP = new Map();
const itemKey = (item) => { const { _u, ...rest } = item; return JSON.stringify(rest); };
function buildSnap() {
  SNAP = new Map();
  for (const c of COLLS) for (const it of DB[c]) SNAP.set(c + ':' + it.id, itemKey(it));
}
function stampChanges() {
  const now = Date.now();
  const seen = new Set();
  for (const c of COLLS) {
    for (const it of DB[c]) {
      const k = c + ':' + it.id;
      seen.add(k);
      const key = itemKey(it);
      if (SNAP.get(k) !== key) { it._u = now; SNAP.set(k, key); delete DB.deleted[it.id]; }
    }
  }
  for (const k of [...SNAP.keys()]) {
    if (!seen.has(k)) { DB.deleted[k.slice(k.indexOf(':') + 1)] = now; SNAP.delete(k); }
  }
}
function writeLocal() {
  try { localStorage.setItem(KEY, JSON.stringify(DB)); }
  catch (e) { toast('Speichern fehlgeschlagen – Speicher voll?'); }
}
buildSnap();
function save() {
  stampChanges();
  writeLocal();
  scheduleSync(1500);
}
let saveTimer = null;
const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 350); };

/* ---------- UI-Status ---------- */
const UI = {
  view: 'home',
  calMode: 'week',
  calDate: new Date(),
  scrollToMorning: true,
  noteId: null,
  noteFilter: 'all',
  noteSearch: '',
  packEdit: false,
};
let FORM = {};
let PICK = {};
let OPEN_PICK = null;

/* ---------- Hell / Dunkel ---------- */
const THEME_KEY = 'swf-orga-theme';
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
function themeSetting() { try { return localStorage.getItem(THEME_KEY) || 'system'; } catch (e) { return 'system'; } }
function applyTheme() {
  const t = themeSetting();
  const dark = t === 'dark' || (t === 'system' && darkQuery.matches);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#0E0E10' : '#ffffff');
}
function setTheme(t) {
  try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* ignore */ }
  applyTheme();
  $$('[data-action="set-theme"]').forEach((b) => b.classList.toggle('on', b.dataset.theme === t));
}
darkQuery.addEventListener?.('change', applyTheme);
applyTheme();

/* ---------- Toast ---------- */
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2300);
}

/* ---------- Modal ---------- */
function openModal(html, cls = '') {
  const old = $('.modal-ov');
  if (old) old.remove();
  OPEN_PICK = null;
  const ov = document.createElement('div');
  ov.className = 'modal-ov';
  ov.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  ov.addEventListener('mousedown', (e) => { if (e.target === ov) closeModal(); });
  document.body.appendChild(ov);
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => ov.classList.add('show'));
  return ov;
}
function closeModal() {
  const ov = $('.modal-ov');
  if (!ov) return;
  ov.classList.remove('show');
  ov.classList.add('closing');
  setTimeout(() => ov.remove(), 220);
  document.body.classList.remove('modal-open');
  OPEN_PICK = null;
  setTimeout(() => { if (SYNC.renderPending) softRender(); }, 260);
}

/* =========================================================
   Picker (Datum: Kalender wie iOS, Uhrzeit: Drehrad wie iOS)
   ========================================================= */
const WH = 36;
function buildWheel(items, idx, onChange) {
  const col = document.createElement('div');
  col.className = 'wheel';
  col.innerHTML = `<div class="wheel-spacer"></div>${items.map((it, i) => `<div class="wheel-item" data-i="${i}">${it.label}</div>`).join('')}<div class="wheel-spacer"></div>`;
  const els = $$('.wheel-item', col);
  let cur = idx, timer = null, raf = 0;
  const paint = () => {
    raf = 0;
    const center = col.scrollTop / WH;
    els.forEach((el, i) => {
      const d = i - center;
      if (Math.abs(d) > 4) { el.style.opacity = '0'; return; }
      el.style.transform = `rotateX(${(-d * 20).toFixed(1)}deg)`;
      el.style.opacity = String(Math.max(0.12, 1 - Math.abs(d) * 0.28));
      el.classList.toggle('sel', Math.round(center) === i);
    });
  };
  col.addEventListener('scroll', () => {
    if (!raf) raf = requestAnimationFrame(paint);
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!col.isConnected) return; // Rad wurde geschlossen
      const i = Math.max(0, Math.min(items.length - 1, Math.round(col.scrollTop / WH)));
      if (Math.abs(col.scrollTop - i * WH) > 1) col.scrollTo({ top: i * WH, behavior: 'smooth' });
      if (i !== cur) { cur = i; onChange(items[i].v); }
    }, 120);
  }, { passive: true });
  col.addEventListener('click', (e) => {
    const it = e.target.closest('.wheel-item');
    if (it) col.scrollTo({ top: +it.dataset.i * WH, behavior: 'smooth' });
  });
  requestAnimationFrame(() => { col.scrollTop = idx * WH; paint(); });
  return col;
}

function pickPills(key) {
  const p = PICK[key];
  if (!p) return '';
  const v = p.get();
  const mode = p.mode ? p.mode() : 'date';
  const d = parse(v);
  const invalid = p.invalid && p.invalid();
  const isOpen = (part) => OPEN_PICK && OPEN_PICK.key === key && OPEN_PICK.part === part ? 'active' : '';
  return `
    <button type="button" class="pill ${isOpen('date')} ${invalid ? 'invalid' : ''}" data-action="pick" data-key="${key}" data-part="date">${d ? fmt(d, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : (p.placeholder || 'Datum wählen')}</button>
    ${mode === 'datetime' ? `<button type="button" class="pill time ${isOpen('time')} ${invalid ? 'invalid' : ''}" data-action="pick" data-key="${key}" data-part="time">${d ? fmtTime(d) : '--:--'}</button>` : ''}
    ${p.clearable && v ? `<button type="button" class="pill-clear" data-action="pick-clear" data-key="${key}" aria-label="Entfernen">${icon('x')}</button>` : ''}`;
}
function pickRow(key, label) {
  return `<div class="row pick-row"><span class="row-label">${label}</span><div class="pills" data-pills="${key}">${pickPills(key)}</div></div><div class="pick-host" data-host="${key}"></div>`;
}
function refreshPick(key) {
  const el = $(`[data-pills="${key}"]`);
  if (el) el.innerHTML = pickPills(key);
}
function closePickers() {
  $$('.pick-host.open').forEach((h) => { h.classList.remove('open'); h.innerHTML = ''; });
  $$('.pill.active').forEach((b) => b.classList.remove('active'));
  OPEN_PICK = null;
}
function togglePicker(key, part) {
  const same = OPEN_PICK && OPEN_PICK.key === key && OPEN_PICK.part === part;
  closePickers();
  if (same) return;
  const host = $(`[data-host="${key}"]`);
  if (!host || !PICK[key]) return;
  OPEN_PICK = { key, part };
  host.classList.add('open');
  if (part === 'date') {
    const v = PICK[key].get();
    host.innerHTML = miniCal(key, v ? parse(v) : new Date());
  } else {
    host.innerHTML = '';
    host.appendChild(timeWheels(key));
  }
  refreshPick(key);
}
function miniCal(key, monthDate) {
  const p = PICK[key];
  const sel = parse(p.get());
  const today = new Date();
  const y = monthDate.getFullYear(), m = monthDate.getMonth();
  const first = new Date(y, m, 1);
  const start = startOfWeek(first);
  const days = [];
  for (let i = 0; i < 42; i++) days.push(addDays(start, i));
  if (days[35].getMonth() !== m) days.length = 35;
  return `<div class="minical" data-month="${y}-${pad(m + 1)}">
    <div class="mc-head">
      <strong>${fmt(first, { month: 'long', year: 'numeric' })}</strong>
      <div class="mc-nav">
        <button type="button" data-action="mc-nav" data-key="${key}" data-dir="-1" aria-label="Vorheriger Monat">${icon('left')}</button>
        <button type="button" data-action="mc-nav" data-key="${key}" data-dir="1" aria-label="Nächster Monat">${icon('right')}</button>
      </div>
    </div>
    <div class="mc-grid">
      ${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((w) => `<span class="mc-dow">${w}</span>`).join('')}
      ${days.map((d) => `<button type="button" class="mc-day ${d.getMonth() !== m ? 'out' : ''} ${sameDay(d, sel) ? 'sel' : ''} ${sameDay(d, today) ? 'today' : ''}" data-action="mc-day" data-key="${key}" data-date="${toDateStr(d)}">${d.getDate()}</button>`).join('')}
    </div>
  </div>`;
}
function timeWheels(key) {
  const p = PICK[key];
  const d = parse(p.get()) || new Date();
  let H = d.getHours();
  let M = Math.min(55, Math.round(d.getMinutes() / 5) * 5);
  const wrap = document.createElement('div');
  wrap.className = 'wheels';
  const commit = () => {
    const cur = p.get() || toLocal(new Date());
    p.set(`${cur.slice(0, 10)}T${pad(H)}:${pad(M)}`);
    refreshPick(key);
  };
  const hours = Array.from({ length: 24 }, (_, i) => ({ v: i, label: pad(i) }));
  const mins = Array.from({ length: 12 }, (_, i) => ({ v: i * 5, label: pad(i * 5) }));
  const sep = document.createElement('div');
  sep.className = 'wheel-sep';
  sep.textContent = ':';
  wrap.append(buildWheel(hours, H, (v) => { H = v; commit(); }), sep, buildWheel(mins, M / 5, (v) => { M = v; commit(); }));
  return wrap;
}

/* =========================================================
   Kalender-Export (.ics) für den iPhone-Kalender
   ========================================================= */
const icsEsc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
const icsDT = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
const icsDate = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const icsStamp = () => new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
function icsFold(line) {
  let out = '';
  while (line.length > 72) {
    let cut = 72;
    const code = line.charCodeAt(cut - 1);
    if (code >= 0xd800 && code <= 0xdbff) cut--;
    out += line.slice(0, cut) + '\r\n ';
    line = line.slice(cut);
  }
  return out + line;
}
function allDayAlarm(daysBefore, label) {
  const h = daysBefore * 24 - 9; // Erinnerung um 9:00 Uhr
  return ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(label)}`, `TRIGGER:${h > 0 ? '-PT' + h + 'H' : 'PT' + -h + 'H'}`, 'END:VALARM'];
}
function eventVevents(e) {
  const s = parse(e.start), en = parse(e.end);
  const tags = (e.tags || []).map(tagById).filter(Boolean);
  const summary = `${tags[0] ? tags[0].emoji + ' ' : ''}${e.title}`;
  const linkedNotes = DB.notes.filter((n) => n.eventId === e.id && (n.body || n.title));
  const desc = [
    tags.length ? 'Markierungen: ' + tags.map((t) => t.name).join(', ') : '',
    e.client ? 'Kunde: ' + e.client : '',
    e.desc || '',
    (e.tags || []).includes('edit') && e.deadline ? `Abgabe: ${fmt(parse(e.deadline), { day: 'numeric', month: 'long', year: 'numeric' })} · ${e.correction || 1}. Korrekturschleife` : '',
    linkedNotes.length ? 'Notizen:\n' + linkedNotes.map((n) => '– ' + (n.title && !(n.body || '').startsWith(n.title.replace(/…$/, '')) ? [n.title, n.body].filter(Boolean).join(': ') : n.body || n.title)).join('\n') : '',
    e.location ? 'Google Maps: ' + mapsUrl(e.location) : '',
  ].filter(Boolean).join('\n\n');
  const L = ['BEGIN:VEVENT', `UID:${e.id}@samwinkler-orga`, `DTSTAMP:${icsStamp()}`];
  if (e.allDay) L.push(`DTSTART;VALUE=DATE:${icsDate(s)}`, `DTEND;VALUE=DATE:${icsDate(addDays(startOfDay(en), 1))}`);
  else L.push(`DTSTART:${icsDT(s)}`, `DTEND:${icsDT(en)}`);
  L.push(`SUMMARY:${icsEsc(summary)}`);
  if (e.location) L.push(`LOCATION:${icsEsc(e.location)}`, `URL:${mapsUrl(e.location)}`);
  if (desc) L.push(`DESCRIPTION:${icsEsc(desc)}`);
  if (e.allDay) L.push(...allDayAlarm(1, summary));
  else L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(summary)}`, 'TRIGGER:-PT1H', 'END:VALARM');
  L.push('END:VEVENT');
  if ((e.tags || []).includes('edit') && e.deadline) {
    const d = parse(e.deadline);
    const sum = `🖥️ Abgabe: ${e.title}`;
    L.push('BEGIN:VEVENT', `UID:${e.id}-abgabe@samwinkler-orga`, `DTSTAMP:${icsStamp()}`, `DTSTART;VALUE=DATE:${icsDate(d)}`, `DTEND;VALUE=DATE:${icsDate(addDays(d, 1))}`,
      `SUMMARY:${icsEsc(sum)}`, `DESCRIPTION:${icsEsc(`Bildbearbeitung · ${e.correction || 1}. Korrekturschleife`)}`, ...allDayAlarm(1, sum), 'END:VEVENT');
  }
  return L;
}
function financeVevents(f) {
  if (!f.nextDue) return [];
  const d = parse(f.nextDue);
  const sum = `${FIN_KINDS[f.kind]?.emoji || '💳'} ${f.name}${f.amount ? ' · ' + money(f.amount) : ''}`;
  const L = ['BEGIN:VEVENT', `UID:${f.id}@samwinkler-orga`, `DTSTAMP:${icsStamp()}`, `DTSTART;VALUE=DATE:${icsDate(d)}`, `DTEND;VALUE=DATE:${icsDate(addDays(d, 1))}`, `SUMMARY:${icsEsc(sum)}`];
  const iv = INTERVALS[f.interval];
  if (iv && iv.m === 12) L.push('RRULE:FREQ=YEARLY');
  else if (iv && iv.m) L.push(`RRULE:FREQ=MONTHLY;INTERVAL=${iv.m}`);
  const desc = [f.kind === 'tax' ? 'Umsatzsteuer-Voranmeldung über ELSTER abgeben und Zahlung leisten.' : `Abbuchung ${iv ? iv.name : ''}`, f.note].filter(Boolean).join('\n');
  L.push(`DESCRIPTION:${icsEsc(desc)}`, ...allDayAlarm(Number(f.remind) || 0, sum), 'END:VEVENT');
  return L;
}
function reelVevents(r) {
  const L = [];
  const plats = (r.platforms || []).map((p) => PLATFORMS[p]?.name).filter(Boolean).join(', ');
  const add = (key, emoji, label) => {
    if (!r[key]) return;
    const st = STAGES.find((x) => x.dateKey === key)?.id;
    if (DB.events.some((e) => e.reelId === r.id && e.reelStage === st && e.start.slice(0, 10) === r[key])) return;
    const d = parse(r[key]);
    const sum = `${emoji} ${label}: ${r.title}`;
    L.push('BEGIN:VEVENT', `UID:${r.id}-${key}@samwinkler-orga`, `DTSTAMP:${icsStamp()}`, `DTSTART;VALUE=DATE:${icsDate(d)}`, `DTEND;VALUE=DATE:${icsDate(addDays(d, 1))}`,
      `SUMMARY:${icsEsc(sum)}`, `DESCRIPTION:${icsEsc([r.topic, plats ? 'Plattformen: ' + plats : ''].filter(Boolean).join('\n'))}`, ...allDayAlarm(0, sum), 'END:VEVENT');
  };
  add('recordDate', '🎬', 'Reel-Aufnahme');
  add('editDate', '✂️', 'Reel-Schnitt fertig');
  add('publishDate', '🚀', 'Reel veröffentlichen');
  return L;
}
function buildICS(lines) {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sam Winkler Fotografie//Organisation//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...lines, 'END:VCALENDAR'].map(icsFold).join('\r\n');
}
function downloadICS(filename, text) {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) {
    // Safari auf dem iPhone öffnet so direkt den Dialog „Zum Kalender hinzufügen“
    window.location.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(text);
    return;
  }
  downloadBlob(filename, text, 'text/calendar;charset=utf-8');
}
function downloadBlob(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
const slug = (s) => String(s || 'termin').toLowerCase().replace(/[äöüß]/g, (c) => ({ ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }[c])).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'termin';

/* =========================================================
   Abfragen
   ========================================================= */
const sortByStart = (a, b) => parse(a.start) - parse(b.start);
function eventsOnDay(d) {
  const ds = startOfDay(d), de = addDays(ds, 1);
  return DB.events.filter((e) => parse(e.start) < de && parse(e.end) >= ds && !(parse(e.end).getTime() === ds.getTime() && !e.allDay)).sort(sortByStart);
}
function upcomingEvents() {
  const now = new Date();
  return DB.events.filter((e) => parse(e.end) >= now).sort(sortByStart);
}
// Ganztägige Marker: Abgaben, Reel-Termine, Zahlungen
function markersForDay(d) {
  const ds = toDateStr(d);
  const out = [];
  for (const e of DB.events) {
    if ((e.tags || []).includes('edit') && e.deadline === ds) {
      out.push({ label: `Abgabe: ${e.title}`, emoji: '🖥️', t: tagById('edit'), action: 'open-event', id: e.id });
    }
  }
  for (const r of DB.reels) {
    const covered = (st) => DB.events.some((e) => e.reelId === r.id && e.reelStage === st && e.start.slice(0, 10) === ds);
    if (r.recordDate === ds && !covered('aufnahme')) out.push({ label: `Aufnahme: ${r.title}`, emoji: '🎬', t: STAGES[0], action: 'reel-open', id: r.id });
    if (r.editDate === ds && !covered('schnitt')) out.push({ label: `Schnitt: ${r.title}`, emoji: '✂️', t: STAGES[1], action: 'reel-open', id: r.id });
    if (r.publishDate === ds && !covered('veroeffentlichung')) out.push({ label: `Online: ${r.title}`, emoji: '🚀', t: STAGES[2], action: 'reel-open', id: r.id });
  }
  for (const f of DB.finance) {
    if (f.nextDue === ds) out.push({ label: f.name, emoji: FIN_KINDS[f.kind]?.emoji || '💳', t: { c: '#6E6E73', bg: '#F2F2F4' }, action: 'fin-edit', id: f.id });
  }
  return out;
}
const markerChip = (m) => `<button type="button" class="marker" data-action="${m.action}" data-id="${m.id}" style="--tc:${m.t.c};--tb:${m.t.bg}" title="${esc(m.label)}"><span>${m.emoji}</span><span class="mt">${esc(m.label)}</span></button>`;

function evChip(e, showTime = true) {
  const t = mainTag(e);
  return `<button type="button" class="chip-ev" data-action="open-event" data-id="${e.id}" style="${tagVars(t)}" title="${esc(e.title)}">
    <span class="ce-emoji">${t.emoji}</span>${showTime && !e.allDay ? `<span class="ce-time">${fmtTime(parse(e.start))}</span>` : ''}<span class="ce-title">${esc(e.title)}</span></button>`;
}
const tagBadges = (tags, small) => (tags || []).map(tagById).filter(Boolean).map((t) => `<span class="tag ${small ? 'sm' : ''}" style="${tagVars(t)}">${t.emoji} ${t.name}</span>`).join('');

function pageHead(title, sub, actions = '') {
  return `<header class="page-head"><div class="ph-text"><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div><div class="head-actions">${actions}</div></header>`;
}
const emptyState = (emoji, title, text, btn = '') => `<div class="empty"><div class="empty-emoji">${emoji}</div><strong>${title}</strong><p>${text}</p>${btn}</div>`;

/* =========================================================
   VIEW: Start
   ========================================================= */
function heroCountdown(e) {
  const now = new Date(), s = parse(e.start), en = parse(e.end);
  if (s <= now && en >= now) return `Läuft gerade${e.allDay ? '' : ' · bis ' + fmtTime(en)}`;
  const n = dayDiff(s);
  if (n === 0) {
    const m = Math.round((s - now) / 6e4);
    const h = Math.floor(m / 60), mi = m % 60;
    return `Heute · in ${h ? h + ' Std. ' : ''}${mi} Min.`;
  }
  return inDays(n).replace(/^./, (c) => c.toUpperCase());
}
function viewHome() {
  const now = new Date();
  const h = now.getHours();
  const greet = h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend';
  const up = upcomingEvents();
  const next = up[0];

  let hero;
  if (next) {
    const t = mainTag(next);
    const s = parse(next.start);
    hero = `<section class="hero" style="${tagVars(t)}">
      <div class="hero-main" data-action="open-event" data-id="${next.id}">
        <div class="hero-kicker"><span class="pulse"></span>Nächster Termin · ${heroCountdown(next)}</div>
        <h2 class="hero-title"><span class="hero-emoji">${t.emoji}</span>${esc(next.title)}</h2>
        <div class="hero-meta">
          <span>${icon('calendar')} ${fmt(s, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          <span>${icon('clock')} ${rangeLabel(next)}</span>
          ${next.location ? `<span>${icon('pin')} ${esc(next.location)}</span>` : ''}
          ${next.client ? `<span>👤 ${esc(next.client)}</span>` : ''}
        </div>
        <div class="tags">${tagBadges(next.tags)}</div>
      </div>
      <div class="hero-actions">
        <button type="button" class="btn primary" data-action="export-event" data-id="${next.id}">${icon('phone')} In iPhone-Kalender</button>
        ${next.location ? `<a class="btn" href="${routeUrl(next.location)}" target="_blank" rel="noopener">${icon('route')} Route</a>` : ''}
        <button type="button" class="btn" data-action="open-event" data-id="${next.id}">Details</button>
      </div>
    </section>`;
  } else {
    hero = `<section class="hero hero-empty" style="--tc:#6E6E73;--tb:#F4F4F6">
      <div class="hero-main"><div class="hero-kicker">Nächster Termin</div><h2 class="hero-title">Keine anstehenden Termine</h2><p class="muted">Lege deinen nächsten Auftrag an – er erscheint dann hier.</p></div>
      <div class="hero-actions"><button type="button" class="btn primary" data-action="new-event">${icon('plus')} Termin anlegen</button></div>
    </section>`;
  }

  // Wochenstreifen
  const ws = startOfWeek(now);
  const week = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const weekStrip = `<section class="card span-all">
    <div class="card-head"><h3>Diese Woche <span class="muted">· KW ${isoWeek(now)}</span></h3><a class="link" href="#/termine">Kalender ${icon('arrow')}</a></div>
    <div class="week-strip">
      ${week.map((d) => {
        const evs = eventsOnDay(d), mk = markersForDay(d);
        return `<div class="ws-day ${sameDay(d, now) ? 'today' : ''} ${d < startOfDay(now) ? 'past' : ''}">
          <button type="button" class="ws-head" data-action="goto-day" data-date="${toDateStr(d)}"><span>${fmt(d, { weekday: 'short' })}</span><strong>${d.getDate()}</strong></button>
          <div class="ws-items">${evs.map((e) => evChip(e)).join('')}${mk.map(markerChip).join('')}${!evs.length && !mk.length ? '<span class="ws-free">frei</span>' : ''}</div>
        </div>`;
      }).join('')}
    </div>
  </section>`;

  // Abgaben
  const edits = DB.events.filter((e) => (e.tags || []).includes('edit') && e.deadline && dayDiff(parse(e.deadline)) >= -3).sort((a, b) => parse(a.deadline) - parse(b.deadline)).slice(0, 5);
  const editCard = `<section class="card">
    <div class="card-head"><h3>🖥️ Abgaben Bildbearbeitung</h3></div>
    ${edits.length ? `<div class="list">${edits.map((e) => {
      const n = dayDiff(parse(e.deadline));
      return `<button type="button" class="li" data-action="open-event" data-id="${e.id}">
        <div class="li-main"><strong>${esc(e.title)}</strong><span class="muted">${fmt(parse(e.deadline), { weekday: 'short', day: 'numeric', month: 'short' })} · <span class="corr c${e.correction || 1}">${e.correction || 1}. Korrektur</span></span></div>
        <span class="due ${n < 0 ? 'over' : n <= 3 ? 'soon' : ''}">${inDays(n)}</span></button>`;
    }).join('')}</div>` : '<p class="muted pad">Keine offenen Abgaben.</p>'}
  </section>`;

  // Zahlungen
  const fins = DB.finance.filter((f) => f.nextDue).sort((a, b) => parse(a.nextDue) - parse(b.nextDue)).slice(0, 4);
  const missing = DB.finance.filter((f) => !f.nextDue).length;
  const finCard = `<section class="card">
    <div class="card-head"><h3>💶 Zahlungen</h3><a class="link" href="#/finanzen">Alle ${icon('arrow')}</a></div>
    ${fins.length ? `<div class="list">${fins.map((f) => {
      const n = dayDiff(parse(f.nextDue));
      return `<button type="button" class="li" data-action="fin-edit" data-id="${f.id}">
        <div class="li-main"><strong>${FIN_KINDS[f.kind]?.emoji || ''} ${esc(f.name)}</strong><span class="muted">${fmt(parse(f.nextDue), { day: 'numeric', month: 'short' })}${f.amount ? ' · ' + money(f.amount) : ''}</span></div>
        <span class="due ${n < 0 ? 'over' : n <= 7 ? 'soon' : ''}">${inDays(n)}</span></button>`;
    }).join('')}</div>` : ''}
    ${missing ? `<p class="muted pad small">${missing} ${missing === 1 ? 'Abo hat' : 'Abos haben'} noch kein Fälligkeitsdatum.</p>` : ''}
  </section>`;

  // Reels
  const reelCard = `<section class="card">
    <div class="card-head"><h3>🎬 Reels</h3><a class="link" href="#/reels">Board ${icon('arrow')}</a></div>
    <div class="stage-sum">${STAGES.map((s) => `<a href="#/reels" class="ss" style="--tc:${s.c};--tb:${s.bg}"><span>${s.emoji}</span><strong>${DB.reels.filter((r) => r.stage === s.id).length}</strong><small>${s.name}</small></a>`).join('')}</div>
    ${(() => {
      const nx = DB.reels.filter((r) => r.stage !== 'done' && r.publishDate && dayDiff(parse(r.publishDate)) >= 0).sort((a, b) => parse(a.publishDate) - parse(b.publishDate))[0];
      return nx ? `<button type="button" class="li" data-action="reel-open" data-id="${nx.id}"><div class="li-main"><strong>🚀 ${esc(nx.title)}</strong><span class="muted">Online ${inDays(dayDiff(parse(nx.publishDate)))}</span></div><span class="plats">${(nx.platforms || []).map((p) => PLATFORMS[p]?.svg() || '').join('')}</span></button>` : '';
    })()}
  </section>`;

  // Packliste
  const done = DB.packing.filter((i) => i.checked).length, total = DB.packing.length;
  const packCard = `<section class="card">
    <div class="card-head"><h3>🎒 Packliste</h3><a class="link" href="#/packliste">Öffnen ${icon('arrow')}</a></div>
    <div class="pack-mini">${ring(done, total, 64)}<div><strong>${done} von ${total}</strong><p class="muted">${done === total && total ? 'Alles eingepackt – los geht’s!' : 'Teile eingepackt'}</p></div></div>
  </section>`;

  // Notizen
  const notes = [...DB.notes].sort((a, b) => (b.updated || 0) - (a.updated || 0)).slice(0, 4);
  const noteCard = `<section class="card">
    <div class="card-head"><h3>📝 Letzte Notizen</h3><a class="link" href="#/notizen">Alle ${icon('arrow')}</a></div>
    ${notes.length ? `<div class="list">${notes.map((n) => `<button type="button" class="li" data-action="note-open" data-id="${n.id}"><div class="li-main"><strong>${esc(n.title || 'Ohne Titel')}</strong><span class="muted clamp1">${esc((n.body || '').slice(0, 90)) || '–'}</span></div></button>`).join('')}</div>` : '<p class="muted pad">Noch keine Notizen.</p>'}
  </section>`;

  return `${pageHead(`${greet}, Sam`, fmt(now, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    `<button type="button" class="btn icon-only mobile-only settings-btn" data-action="settings" aria-label="Daten & Sync">${icon('sliders')}<span class="sync-dot ${syncLabel().cls}"></span></button><button type="button" class="btn primary" data-action="new-event">${icon('plus')}<span>Termin</span></button>`)}
    ${hero}
    <div class="grid">${weekStrip}${editCard}${finCard}${reelCard}${packCard}${noteCard}</div>`;
}
function ring(done, total, size) {
  const r = size / 2 - 5, c = 2 * Math.PI * r, p = total ? done / total : 0;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle class="ring-track" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#EEEEF0" stroke-width="6"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" style="stroke:${p === 1 ? 'var(--ok)' : 'var(--ink)'}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 ${size / 2} ${size / 2})"/><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" font-size="${size * 0.24}" font-weight="700" style="fill:var(--ink)">${Math.round(p * 100)}%</text></svg>`;
}

/* =========================================================
   VIEW: Termine (Tag / Woche / Monat)
   ========================================================= */
const hourPx = () => (isMobile() ? 52 : 56);
function calTitle() {
  const d = UI.calDate;
  if (UI.calMode === 'day') return fmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  if (UI.calMode === 'month') return fmt(d, { month: 'long', year: 'numeric' });
  const s = startOfWeek(d), e = addDays(s, 6);
  const sameM = s.getMonth() === e.getMonth();
  if (isMobile()) return `${s.getDate()}.${sameM ? '' : ' ' + fmt(s, { month: 'short' })} – ${e.getDate()}. ${fmt(e, { month: 'short', year: 'numeric' })}`;
  return `${s.getDate()}.${sameM ? '' : ' ' + fmt(s, { month: 'short' })} – ${e.getDate()}. ${fmt(e, { month: 'long', year: 'numeric' })}`;
}
function viewCalendar() {
  const mode = UI.calMode;
  const toolbar = `<div class="cal-toolbar">
    <div class="cal-nav">
      <button type="button" class="btn icon-only" data-action="cal-prev" aria-label="Zurück">${icon('left')}</button>
      <button type="button" class="btn" data-action="cal-today">Heute</button>
      <button type="button" class="btn icon-only" data-action="cal-next" aria-label="Weiter">${icon('right')}</button>
      <h2 class="cal-title">${calTitle()}${mode === 'week' ? ` <span class="muted">KW ${isoWeek(UI.calDate)}</span>` : ''}</h2>
    </div>
    <div class="seg cal-seg">
      ${[['day', 'Tag'], ['week', 'Woche'], ['month', 'Monat']].map(([m, n]) => `<button type="button" class="${mode === m ? 'on' : ''}" data-action="cal-mode" data-mode="${m}">${n}</button>`).join('')}
    </div>
  </div>`;
  let body;
  if (mode === 'month') body = monthView();
  else if (mode === 'day') body = timeGrid([startOfDay(UI.calDate)]);
  else body = isMobile() ? weekAgenda() : timeGrid(Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(UI.calDate), i)));
  return `${pageHead('Termine', '', `<button type="button" class="btn primary" data-action="new-event">${icon('plus')}<span>Termin</span></button>`)}${toolbar}${body}${legend()}`;
}
const legend = () => `<div class="legend">${TAGS.map((t) => `<span class="tag sm" style="${tagVars(t)}">${t.emoji} ${t.name}</span>`).join('')}</div>`;

function layoutDay(segs) {
  segs.sort((a, b) => a.s - b.s || b.e - a.e);
  const clusters = [];
  let cur = [], curEnd = -1;
  for (const s of segs) {
    if (cur.length && s.s >= curEnd) { clusters.push(cur); cur = []; curEnd = -1; }
    cur.push(s);
    curEnd = Math.max(curEnd, s.le);
  }
  if (cur.length) clusters.push(cur);
  for (const cl of clusters) {
    const ends = [];
    for (const s of cl) {
      let i = ends.findIndex((end) => end <= s.s);
      if (i < 0) { i = ends.length; ends.push(s.le); } else ends[i] = s.le;
      s.col = i;
    }
    cl.forEach((s) => (s.n = ends.length));
  }
  return segs;
}
function timeGrid(days) {
  const H = hourPx();
  const today = new Date();
  const cols = days.length;
  const head = `<div class="tg-head" style="--cols:${cols}"><div class="tg-gutter"></div>${days.map((d) => `
    <button type="button" class="tg-dayhead ${sameDay(d, today) ? 'is-today' : ''}" data-action="goto-day" data-date="${toDateStr(d)}">
      <span class="dow">${fmt(d, { weekday: cols === 1 ? 'long' : 'short' })}</span><span class="dnum">${d.getDate()}</span></button>`).join('')}</div>`;
  const allday = days.map((d) => {
    const ad = eventsOnDay(d).filter((e) => e.allDay);
    return ad.map((e) => evChip(e, false)).join('') + markersForDay(d).map(markerChip).join('');
  });
  const alldayRow = allday.some(Boolean) ? `<div class="tg-allday" style="--cols:${cols}"><div class="tg-gutter"><span>ganzt.</span></div>${allday.map((h) => `<div class="tg-ad-cell">${h}</div>`).join('')}</div>` : '';

  const colsHtml = days.map((d) => {
    const ds = startOfDay(d), de = addDays(ds, 1);
    const segs = eventsOnDay(d).filter((e) => !e.allDay).map((e) => {
      const s = Math.max(parse(e.start), ds), en = Math.min(parse(e.end), de);
      const sm = (s - ds) / 6e4, em = (en - ds) / 6e4;
      return { e, s: sm, e2: em, le: Math.max(em, sm + 30) };
    });
    layoutDay(segs);
    const evHtml = segs.map((g) => {
      const t = mainTag(g.e);
      const top = (g.s / 60) * H, hgt = Math.max(((g.e2 - g.s) / 60) * H - 2, 20);
      const w = 100 / g.n;
      const short = hgt < 40;
      return `<button type="button" class="ev ${short ? 'short' : ''}" data-action="open-event" data-id="${g.e.id}" style="${tagVars(t)};top:${top}px;height:${hgt}px;left:calc(${g.col * w}% + 2px);width:calc(${w}% - 4px)">
        <span class="ev-title">${t.emoji} ${esc(g.e.title)}</span>
        <span class="ev-time">${fmtTime(parse(g.e.start))} – ${fmtTime(parse(g.e.end))}</span>
        ${!short && g.e.location ? `<span class="ev-loc">${esc(g.e.location)}</span>` : ''}
      </button>`;
    }).join('');
    const nowLine = sameDay(d, today) ? `<div class="now-line" style="top:${((today.getHours() * 60 + today.getMinutes()) / 60) * H}px"></div>` : '';
    return `<div class="tg-col ${sameDay(d, today) ? 'is-today' : ''}" data-date="${toDateStr(d)}">${evHtml}${nowLine}</div>`;
  }).join('');

  const times = Array.from({ length: 24 }, (_, h) => `<div class="tg-time" style="top:${h * H}px">${h ? pad(h) + ':00' : ''}</div>`).join('');
  return `<div class="timegrid ${cols === 1 ? 'one' : ''}" style="--hour:${H}px">
    ${head}${alldayRow}
    <div class="tg-scroll" id="tgScroll"><div class="tg-grid" style="--cols:${cols};height:${24 * H}px"><div class="tg-times">${times}</div>${colsHtml}</div></div>
  </div>`;
}
function weekAgenda() {
  const ws = startOfWeek(UI.calDate);
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const strip = `<div class="day-strip">${days.map((d) => {
    const evs = eventsOnDay(d);
    return `<button type="button" class="ds-day ${sameDay(d, today) ? 'today' : ''}" data-action="goto-day" data-date="${toDateStr(d)}">
      <span>${fmt(d, { weekday: 'narrow' })}</span><strong>${d.getDate()}</strong>
      <span class="dots">${evs.slice(0, 3).map((e) => `<i style="background:${mainTag(e).c}"></i>`).join('')}</span></button>`;
  }).join('')}</div>`;
  const list = days.map((d) => {
    const evs = eventsOnDay(d), mk = markersForDay(d);
    return `<section class="ag-day ${sameDay(d, today) ? 'today' : ''} ${d < startOfDay(today) ? 'past' : ''}">
      <button type="button" class="ag-head" data-action="goto-day" data-date="${toDateStr(d)}">${dayHeadHtml(d)}</button>
      ${mk.length ? `<div class="ag-markers">${mk.map(markerChip).join('')}</div>` : ''}
      ${evs.length ? evs.map(agendaItem).join('') : (!mk.length ? '<div class="ag-free">Keine Termine</div>' : '')}
    </section>`;
  }).join('');
  return `${strip}<div class="agenda">${list}</div>`;
}
function agendaItem(e) {
  const t = mainTag(e);
  return `<button type="button" class="ag-item" data-action="open-event" data-id="${e.id}" style="${tagVars(t)}">
    <div class="ag-time">${e.allDay ? 'ganztägig' : `<strong>${fmtTime(parse(e.start))}</strong><span>${fmtTime(parse(e.end))}</span>`}</div>
    <div class="ag-body"><strong>${t.emoji} ${esc(e.title)}</strong>${e.location ? `<span class="muted clamp1">${icon('pin')} ${esc(e.location)}</span>` : ''}<div class="tags">${tagBadges(e.tags, true)}</div></div>
  </button>`;
}
function monthView() {
  const d = UI.calDate;
  const y = d.getFullYear(), m = d.getMonth();
  const start = startOfWeek(new Date(y, m, 1));
  const days = [];
  for (let i = 0; i < 42; i++) days.push(addDays(start, i));
  if (days[35].getMonth() !== m) days.length = 35;
  const today = new Date();
  const mobile = isMobile();
  const cells = days.map((day) => {
    const evs = eventsOnDay(day), mk = markersForDay(day);
    const all = [...evs.map((e) => ({ html: evChip(e), c: mainTag(e).c })), ...mk.map((x) => ({ html: markerChip(x), c: x.t.c }))];
    const max = 3;
    return `<div class="mc-cell ${day.getMonth() !== m ? 'out' : ''} ${sameDay(day, today) ? 'today' : ''} ${mobile && sameDay(day, d) ? 'selected' : ''}" data-action="month-cell" data-date="${toDateStr(day)}">
      <span class="mc-num">${day.getDate()}</span>
      ${mobile
        ? `<span class="dots">${all.slice(0, 4).map((a) => `<i style="background:${a.c}"></i>`).join('')}</span>`
        : `<div class="mc-items">${all.slice(0, max).map((a) => a.html).join('')}${all.length > max ? `<span class="more">+${all.length - max} weitere</span>` : ''}</div>`}
    </div>`;
  }).join('');
  const grid = `<div class="month ${days.length === 35 ? 'r5' : 'r6'}"><div class="month-head">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((w) => `<span>${w}</span>`).join('')}</div><div class="month-grid">${cells}</div></div>`;
  if (!mobile) return grid;
  const evs = eventsOnDay(d), mk = markersForDay(d);
  return `${grid}<section class="ag-day selected-day"><div class="ag-head">${dayHeadHtml(d)}</div>
    ${mk.length ? `<div class="ag-markers">${mk.map(markerChip).join('')}</div>` : ''}
    ${evs.length ? evs.map(agendaItem).join('') : (!mk.length ? `<div class="ag-free">Keine Termine · <button type="button" class="link" data-action="new-event" data-date="${toDateStr(d)}">Termin anlegen</button></div>` : '')}</section>`;
}

/* ---------- Termin: Detail ---------- */
function openEventDetail(id) {
  const e = DB.events.find((x) => x.id === id);
  if (!e) return;
  const t = mainTag(e);
  const s = parse(e.start), en = parse(e.end);
  const notes = DB.notes.filter((n) => n.eventId === e.id).sort((a, b) => (b.updated || 0) - (a.updated || 0));
  const isEdit = (e.tags || []).includes('edit');
  const dateLine = sameDay(s, en) ? fmt(s, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : `${fmt(s, { weekday: 'short', day: 'numeric', month: 'long' })} – ${fmt(en, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}`;
  openModal(`
    <div class="m-head"><button type="button" class="link" data-action="close-modal">Schließen</button><h3>Termin</h3><button type="button" class="link strong" data-action="edit-event" data-id="${e.id}">Bearbeiten</button></div>
    <div class="m-body">
      <div class="detail-hero" style="${tagVars(t)}">
        <div class="tags">${tagBadges(e.tags)}</div>
        <h2>${t.emoji} ${esc(e.title)}</h2>
        ${e.client ? `<p class="muted">👤 ${esc(e.client)}</p>` : ''}
      </div>
      ${(() => { const r = e.reelId && DB.reels.find((x) => x.id === e.reelId); if (!r) return ''; const st = STAGES.find((x) => x.id === e.reelStage) || STAGES[0];
        return `<button type="button" class="reel-ev" data-action="reel-open" data-id="${r.id}" style="--tc:${st.c};--tb:${st.bg}"><span>🎬</span><div><strong>${esc(r.title)}</strong><small>Reel-Produktion · ${st.name}</small></div>${icon('right')}</button>`; })()}
      <div class="group">
        <div class="drow">${icon('calendar')}<div><strong>${dateLine}</strong><div class="muted">${rangeLabel(e)}${!e.allDay && durLabel(e) ? ' · ' + durLabel(e) : ''}</div></div></div>
        ${e.location ? `<div class="drow">${icon('pin')}<div><strong>${esc(e.location)}</strong>
          <div class="btn-row"><a class="btn sm" href="${mapsUrl(e.location)}" target="_blank" rel="noopener">Google Maps</a><a class="btn sm" href="${routeUrl(e.location)}" target="_blank" rel="noopener">${icon('route')} Route</a></div></div></div>
          <div class="map-box"><iframe src="${embedUrl(e.location)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Karte"></iframe></div>` : ''}
      </div>
      ${isEdit ? `<div class="group">
        <div class="group-title">🖥️ Bildbearbeitung</div>
        <div class="row"><span class="row-label">Abgabe</span><span>${e.deadline ? `${fmt(parse(e.deadline), { weekday: 'short', day: 'numeric', month: 'long' })} <span class="due ${dayDiff(parse(e.deadline)) < 0 ? 'over' : dayDiff(parse(e.deadline)) <= 3 ? 'soon' : ''}">${inDays(dayDiff(parse(e.deadline)))}</span>` : '<span class="muted">nicht festgelegt</span>'}</span></div>
        <div class="row"><span class="row-label">Korrekturschleife</span><div class="seg">${[1, 2].map((v) => `<button type="button" class="${(e.correction || 1) === v ? 'on' : ''}" data-action="detail-correction" data-id="${e.id}" data-val="${v}">${v}. Schleife</button>`).join('')}</div></div>
      </div>` : ''}
      ${e.desc ? `<div class="group"><div class="group-title">Beschreibung</div><p class="pre">${esc(e.desc)}</p></div>` : ''}
      <div class="group">
        <div class="group-title">📝 Notizen & Kundenwünsche <span class="muted">${notes.length || ''}</span></div>
        ${notes.map((n) => `<button type="button" class="note-mini" data-action="note-open" data-id="${n.id}"><strong>${NOTE_CATS.find((c) => c.id === n.category)?.emoji || '📝'} ${esc(n.title || 'Notiz')}</strong><span class="clamp2 muted">${esc(n.body || '')}</span></button>`).join('')}
        <textarea id="quickNote" rows="2" placeholder="z. B. Kunde wünscht Fotos im Gegenlicht …"></textarea>
        <div class="btn-row end"><button type="button" class="btn sm" data-action="detail-add-note" data-id="${e.id}">${icon('plus')} Notiz speichern</button></div>
      </div>
      <div class="btn-col">
        <button type="button" class="btn primary block" data-action="export-event" data-id="${e.id}">${icon('phone')} In iPhone-Kalender übernehmen</button>
        <button type="button" class="btn danger block" data-action="delete-event" data-id="${e.id}">${icon('trash')} Termin löschen</button>
      </div>
    </div>`, 'sheet');
}

/* ---------- Termin: Formular ---------- */
function openEventForm(id, preset = {}) {
  const e = id ? DB.events.find((x) => x.id === id) : null;
  let start, end;
  if (e) { start = e.start; end = e.end; }
  else if (preset.start) { start = preset.start; end = preset.end; }
  else {
    const base = preset.date ? parse(preset.date) : new Date();
    const now = new Date();
    if (!preset.date || sameDay(base, now)) { base.setHours(now.getHours() + 1, 0, 0, 0); }
    else base.setHours(10, 0, 0, 0);
    start = toLocal(base);
    end = toLocal(new Date(base.getTime() + 2 * 3600e3));
  }
  FORM = {
    id: e?.id || null,
    start, end,
    allDay: !!e?.allDay,
    tags: new Set(e?.tags || []),
    deadline: e?.deadline || '',
    correction: e?.correction || 1,
    reelId: e ? (e.reelId || '') : (preset.reelId || ''),
    reelStage: (e ? e.reelStage : preset.reelStage) || 'aufnahme',
  };
  if (!e && preset.reelId) FORM.tags.add('reel');
  if (FORM.allDay) { FORM.start = FORM.start.slice(0, 10) + 'T10:00'; FORM.end = FORM.end.slice(0, 10) + 'T11:00'; }
  openModal(`
    <form data-form="event" autocomplete="off">
      <div class="m-head"><button type="button" class="link" data-action="close-modal">Abbrechen</button><h3>${e ? 'Termin bearbeiten' : 'Neuer Termin'}</h3><button type="submit" class="link strong">${e ? 'Fertig' : 'Hinzufügen'}</button></div>
      <div class="m-body">
        <div class="group">
          <input class="field-lg" name="title" placeholder="Titel, z. B. Familienshooting Müller" value="${esc(e?.title || preset.title || '')}">
          <input class="field" name="client" placeholder="Kunde / Ansprechpartner (optional)" value="${esc(e?.client || '')}">
        </div>
        <div class="group-label">Markierungen</div>
        <div class="tag-grid">${TAGS.map((t) => `<button type="button" class="tag-chip ${FORM.tags.has(t.id) ? 'on' : ''}" data-action="toggle-tag" data-tag="${t.id}" style="${tagVars(t)}"><span>${t.emoji}</span>${t.name}</button>`).join('')}</div>
        <div class="group edit-only ${FORM.tags.has('edit') ? '' : 'hidden'}">
          <div class="group-title">🖥️ Bildbearbeitung</div>
          ${pickRow('deadline', 'Abgabe')}
          <div class="row"><span class="row-label">Korrekturschleife</span><div class="seg" data-seg="correction">${[1, 2].map((v) => `<button type="button" class="${FORM.correction === v ? 'on' : ''}" data-action="form-correction" data-val="${v}">${v}. Schleife</button>`).join('')}</div></div>
        </div>
        <div class="group reel-only ${FORM.tags.has('reel') ? '' : 'hidden'}">
          <div class="group-title">🎬 Reel-Produktion</div>
          <div class="row"><span class="row-label">Gehört zu</span>
            <select class="field reel-sel" name="reelId"><option value="">Keine Produktion</option>
              ${DB.reels.slice().sort((a, b) => (a.stage === 'done') - (b.stage === 'done') || String(a.title).localeCompare(b.title)).map((r) => `<option value="${r.id}" ${FORM.reelId === r.id ? 'selected' : ''}>${esc(r.title || 'Ohne Titel')}</option>`).join('')}
            </select></div>
          <div class="row wrap"><span class="row-label">Phase</span><div class="seg">${REEL_EV_STAGES.map((s) => `<button type="button" class="${FORM.reelStage === s.id ? 'on' : ''}" data-action="form-reel-stage" data-val="${s.id}">${s.emoji} ${s.name}</button>`).join('')}</div></div>
        </div>
        <div class="group">
          <label class="row"><span class="row-label">Ganztägig</span><input type="checkbox" class="switch" name="allDay" data-change="allday" ${FORM.allDay ? 'checked' : ''}></label>
          ${pickRow('start', 'Beginn')}
          ${pickRow('end', 'Ende')}
        </div>
        <div class="group">
          <div class="row loc-row">${icon('pin')}<input class="field" name="location" data-input="location" placeholder="Ort oder Adresse" value="${esc(e?.location || '')}"></div>
          <div class="map-box ${e?.location ? '' : 'hidden'}" id="mapBox">${e?.location ? `<iframe src="${embedUrl(e.location)}" loading="lazy" title="Karte"></iframe>` : ''}</div>
          <a class="link small maps-link ${e?.location ? '' : 'hidden'}" id="mapsLink" href="${e?.location ? mapsUrl(e.location) : '#'}" target="_blank" rel="noopener">In Google Maps öffnen ${icon('arrow')}</a>
        </div>
        <div class="group"><textarea name="desc" rows="3" placeholder="Beschreibung, Ablauf, Paket …">${esc(e?.desc || '')}</textarea></div>
        ${e ? `<button type="button" class="btn danger block" data-action="delete-event" data-id="${e.id}">${icon('trash')} Termin löschen</button>` : ''}
      </div>
    </form>`, 'sheet');
  PICK = {
    start: {
      kind: 'datetime',
      mode: () => (FORM.allDay ? 'date' : 'datetime'),
      get: () => FORM.start,
      set: (v) => {
        const dur = Math.max(0, parse(FORM.end) - parse(FORM.start));
        FORM.start = v;
        FORM.end = toLocal(new Date(parse(v).getTime() + dur));
        refreshPick('end');
      },
    },
    end: {
      kind: 'datetime',
      mode: () => (FORM.allDay ? 'date' : 'datetime'),
      get: () => FORM.end,
      set: (v) => { FORM.end = v; },
      invalid: () => parse(FORM.end) < parse(FORM.start),
    },
    deadline: { mode: () => 'date', get: () => FORM.deadline, set: (v) => { FORM.deadline = v.slice(0, 10); }, clearable: true, placeholder: 'Datum festlegen' },
  };
  refreshPick('start'); refreshPick('end'); refreshPick('deadline');
  if (!e) setTimeout(() => $('.modal [name="title"]')?.focus(), 250);
}
function submitEvent(form) {
  const fd = new FormData(form);
  const tags = [...FORM.tags];
  const title = String(fd.get('title') || '').trim() || (tags[0] ? tagById(tags[0]).name : 'Termin');
  let start = FORM.start, end = FORM.end;
  if (FORM.allDay) {
    start = start.slice(0, 10) + 'T00:00';
    end = end.slice(0, 10) + 'T23:59';
    if (parse(end) < parse(start)) end = start.slice(0, 10) + 'T23:59';
  } else if (parse(end) <= parse(start)) {
    end = toLocal(new Date(parse(start).getTime() + 3600e3));
  }
  const obj = {
    id: FORM.id || uid(),
    title,
    client: String(fd.get('client') || '').trim(),
    tags,
    allDay: FORM.allDay,
    start, end,
    location: String(fd.get('location') || '').trim(),
    desc: String(fd.get('desc') || '').trim(),
    deadline: FORM.tags.has('edit') ? FORM.deadline : '',
    correction: FORM.correction,
    reelId: FORM.tags.has('reel') ? String(fd.get('reelId') || '') : '',
    reelStage: FORM.tags.has('reel') && fd.get('reelId') ? FORM.reelStage : '',
    created: Date.now(),
  };
  // Datum der Reel-Phase mit dem Termin abgleichen
  const linkedReel = obj.reelId && DB.reels.find((r) => r.id === obj.reelId);
  if (linkedReel) {
    const dk = STAGES.find((x) => x.id === obj.reelStage)?.dateKey;
    if (dk) linkedReel[dk] = start.slice(0, 10);
  }
  const i = DB.events.findIndex((x) => x.id === obj.id);
  if (i >= 0) { obj.created = DB.events[i].created || obj.created; DB.events[i] = obj; } else DB.events.push(obj);
  save();
  closeModal();
  UI.calDate = parse(start);
  render();
  toast(i >= 0 ? 'Termin aktualisiert' : 'Termin angelegt');
}

/* =========================================================
   VIEW: Packliste
   ========================================================= */
function viewPacking() {
  const items = DB.packing;
  const done = items.filter((i) => i.checked).length;
  const groups = [...new Set([...PACK_GROUPS, ...items.map((i) => i.group || 'Zubehör')])];
  const complete = done === items.length && items.length > 0;
  const head = pageHead('Packliste', 'Equipment vor dem Shooting abhaken',
    `<button type="button" class="btn ${UI.packEdit ? 'on' : ''}" data-action="pack-edit">${icon('edit')}<span>${UI.packEdit ? 'Fertig' : 'Bearbeiten'}</span></button>
     <button type="button" class="btn" data-action="pack-reset">${icon('reset')}<span>Zurücksetzen</span></button>`);
  const progress = `<section class="card pack-progress ${complete ? 'complete' : ''}">
    ${ring(done, items.length, 84)}
    <div class="pp-text"><strong>${complete ? 'Alles eingepackt! 🎉' : `${done} von ${items.length} eingepackt`}</strong>
    <p class="muted">${complete ? 'Viel Erfolg beim Shooting.' : `Noch ${items.length - done} ${items.length - done === 1 ? 'Teil' : 'Teile'} offen`}</p>
    <div class="bar"><i style="width:${items.length ? (done / items.length) * 100 : 0}%"></i></div></div>
  </section>`;
  const cards = groups.map((g) => {
    const gi = items.filter((i) => (i.group || 'Zubehör') === g);
    if (!gi.length && !UI.packEdit) return '';
    const gd = gi.filter((i) => i.checked).length;
    return `<section class="card pack-group">
      <div class="card-head"><h3>${{ Kameras: '📷', Objektive: '🔭', 'Strom & Speicher': '🔋', Zubehör: '🧰' }[g] || '📦'} ${esc(g)}</h3><span class="muted">${gd}/${gi.length}</span></div>
      <div class="pack-list">${gi.map((i) => `<button type="button" class="pack-item ${i.checked ? 'on' : ''}" data-action="pack-toggle" data-id="${i.id}">
        <span class="cbx">${icon('check')}</span><span class="pname">${esc(i.name)}</span>
        ${UI.packEdit ? `<span class="pdel" data-action="pack-delete" data-id="${i.id}" aria-label="Entfernen">${icon('trash')}</span>` : ''}</button>`).join('') || '<p class="muted pad small">Leer</p>'}</div>
    </section>`;
  }).join('');
  const addForm = UI.packEdit ? `<form class="card pack-add" data-form="pack-add">
    <input class="field" name="name" placeholder="Neues Equipment, z. B. Reflektor" required>
    <select class="field" name="group">${groups.map((g) => `<option>${esc(g)}</option>`).join('')}</select>
    <button type="submit" class="btn primary">${icon('plus')} Hinzufügen</button>
  </form>` : '';
  return `${head}${progress}${addForm}<div class="pack-grid">${cards}</div>`;
}

/* =========================================================
   VIEW: Reels
   ========================================================= */
function viewReels() {
  const cols = STAGES.map((s) => {
    const list = DB.reels.filter((r) => r.stage === s.id).sort((a, b) => {
      const da = a[s.dateKey] ? parse(a[s.dateKey]) : Infinity, db = b[s.dateKey] ? parse(b[s.dateKey]) : Infinity;
      return s.id === 'done' ? db - da : da - db;
    });
    return `<section class="kcol" style="--tc:${s.c};--tb:${s.bg}">
      <div class="kcol-head"><span class="kh-emoji">${s.emoji}</span><strong>${s.name}</strong><span class="count">${list.length}</span>
        ${s.id !== 'done' ? `<button type="button" class="btn icon-only sm" data-action="reel-new" data-stage="${s.id}" aria-label="Neu in ${s.name}">${icon('plus')}</button>` : ''}</div>
      <div class="kcol-body">${list.map((r) => reelCard(r, s)).join('') || `<div class="kempty">Nichts in „${s.name}“</div>`}</div>
    </section>`;
  }).join('');
  return `${pageHead('Reels & Videos', 'Social-Media-Produktionen planen',
    `<button type="button" class="btn primary" data-action="reel-new">${icon('plus')}<span>Produktion</span></button>`)}
    <div class="kanban">${cols}</div>`;
}
function reelCard(r, s) {
  const idx = STAGES.findIndex((x) => x.id === r.stage);
  const next = STAGES[idx + 1];
  const dk = s.dateKey;
  const dateHtml = r[dk] ? (() => { const n = dayDiff(parse(r[dk])); return `<span class="due ${s.id !== 'done' && n < 0 ? 'over' : s.id !== 'done' && n <= 2 ? 'soon' : ''}">${s.dateLabel} ${fmt(parse(r[dk]), { day: 'numeric', month: 'short' })}</span>`; })() : '';
  return `<article class="reel" data-action="reel-open" data-id="${r.id}">
    <div class="reel-top"><strong>${esc(r.title || 'Ohne Titel')}</strong><span class="plats">${(r.platforms || []).map((p) => PLATFORMS[p]?.svg() || '').join('')}</span></div>
    ${r.topic ? `<p class="clamp2 muted">${esc(r.topic)}</p>` : ''}
    ${(() => { const nx = reelEvents(r.id).find((e) => parse(e.end) >= new Date()); return nx ? `<span class="reel-due">📅 ${fmt(parse(nx.start), { weekday: 'short', day: 'numeric', month: 'short' })}${nx.allDay ? '' : ' · ' + fmtTime(parse(nx.start))} · ${esc(REEL_EV_TITLE[nx.reelStage] || 'Termin')}</span>` : ''; })()}
    <div class="reel-foot">${dateHtml}${next ? `<button type="button" class="btn sm ghost" data-action="reel-advance" data-id="${r.id}" title="Weiter zu ${next.name}">${next.emoji} ${next.name} ${icon('arrow')}</button>` : ''}</div>
  </article>`;
}
function openReelForm(id, stage) {
  const r = id ? DB.reels.find((x) => x.id === id) : null;
  FORM = {
    id: r?.id || null,
    stage: r?.stage || stage || 'aufnahme',
    platforms: new Set(r?.platforms || ['instagram']),
    recordDate: r?.recordDate || '',
    editDate: r?.editDate || '',
    publishDate: r?.publishDate || '',
  };
  openModal(`
    <form data-form="reel" autocomplete="off">
      <div class="m-head"><button type="button" class="link" data-action="close-modal">Abbrechen</button><h3>${r ? 'Produktion' : 'Neue Produktion'}</h3><button type="submit" class="link strong">${r ? 'Fertig' : 'Hinzufügen'}</button></div>
      <div class="m-body">
        <div class="group">
          <input class="field-lg" name="title" placeholder="Titel, z. B. Behind the Scenes Hochzeit" value="${esc(r?.title || '')}">
          <textarea name="topic" rows="3" placeholder="Thema / Idee / Hook …">${esc(r?.topic || '')}</textarea>
        </div>
        <div class="group-label">Plattformen</div>
        <div class="plat-grid">${Object.entries(PLATFORMS).map(([k, p]) => `<button type="button" class="plat ${FORM.platforms.has(k) ? 'on' : ''}" data-action="reel-plat" data-p="${k}">${p.svg()}<span>${p.name}</span><i class="pcheck">${icon('check')}</i></button>`).join('')}</div>
        <div class="group-label">Phase</div>
        <div class="seg stage-seg">${STAGES.map((s) => `<button type="button" class="${FORM.stage === s.id ? 'on' : ''}" data-action="reel-stage" data-stage="${s.id}">${s.emoji} ${s.name}</button>`).join('')}</div>
        <div class="group">
          ${pickRow('recordDate', '🎬 Aufnahme')}
          ${pickRow('editDate', '✂️ Schnitt bis')}
          ${pickRow('publishDate', '🚀 Veröffentlichung')}
        </div>
        <div class="group">
          <div class="group-title">📅 Termine im Kalender</div>
          ${(r ? reelEvents(r.id) : []).map((e) => { const st = STAGES.find((x) => x.id === e.reelStage) || STAGES[0]; const s = parse(e.start);
            return `<button type="button" class="reel-ev" data-action="open-event" data-id="${e.id}" style="--tc:${st.c};--tb:${st.bg}"><span>${st.emoji}</span><div><strong>${esc(e.title)}</strong><small>${fmt(s, { weekday: 'short', day: 'numeric', month: 'short' })} · ${rangeLabel(e)}${e.location ? ' · ' + esc(e.location) : ''}</small></div>${icon('right')}</button>`; }).join('') || '<p class="muted small">Noch keine Termine. Leg einen an, dann steht er mit Uhrzeit im Hauptkalender.</p>'}
          <div class="reel-ev-add">${REEL_EV_STAGES.map((s) => `<button type="button" class="btn sm" data-action="reel-add-event" data-stage="${s.id}">${icon('plus')} ${s.emoji} ${s.name}</button>`).join('')}</div>
        </div>
        <div class="group"><textarea name="notes" rows="4" placeholder="Skript, Shotlist, Musik, Caption, Hashtags …">${esc(r?.notes || '')}</textarea></div>
        ${r ? `<div class="btn-col">
          <button type="button" class="btn block" data-action="reel-export" data-id="${r.id}">${icon('phone')} Termine in iPhone-Kalender</button>
          <button type="button" class="btn danger block" data-action="reel-delete" data-id="${r.id}">${icon('trash')} Produktion löschen</button></div>` : ''}
      </div>
    </form>`, 'sheet');
  const dp = (k) => ({ mode: () => 'date', get: () => FORM[k], set: (v) => { FORM[k] = v.slice(0, 10); }, clearable: true, placeholder: 'Datum festlegen' });
  PICK = { recordDate: dp('recordDate'), editDate: dp('editDate'), publishDate: dp('publishDate') };
  Object.keys(PICK).forEach(refreshPick);
  if (!r) setTimeout(() => $('.modal [name="title"]')?.focus(), 250);
}
function submitReel(form) {
  const { isNew } = persistReel(form);
  save(); closeModal(); render();
  toast(isNew ? 'Produktion angelegt' : 'Produktion gespeichert');
}
function persistReel(form) {
  const fd = new FormData(form);
  const obj = {
    id: FORM.id || uid(),
    title: String(fd.get('title') || '').trim() || 'Neues Reel',
    topic: String(fd.get('topic') || '').trim(),
    notes: String(fd.get('notes') || '').trim(),
    platforms: [...FORM.platforms],
    stage: FORM.stage,
    recordDate: FORM.recordDate, editDate: FORM.editDate, publishDate: FORM.publishDate,
  };
  const i = DB.reels.findIndex((x) => x.id === obj.id);
  if (i >= 0) DB.reels[i] = obj; else DB.reels.push(obj);
  FORM.id = obj.id;
  return { obj, isNew: i < 0 };
}

/* =========================================================
   VIEW: Notizen
   ========================================================= */
function filteredNotes() {
  const q = UI.noteSearch.trim().toLowerCase();
  return [...DB.notes]
    .filter((n) => UI.noteFilter === 'all' || n.category === UI.noteFilter)
    .filter((n) => {
      if (!q) return true;
      const ev = DB.events.find((e) => e.id === n.eventId);
      return [n.title, n.body, ev?.title, ev?.client].join(' ').toLowerCase().includes(q);
    })
    .sort((a, b) => (b.updated || 0) - (a.updated || 0));
}
function noteListHtml() {
  const list = filteredNotes();
  if (!list.length) return `<div class="kempty">${DB.notes.length ? 'Keine Treffer' : 'Noch keine Notizen'}</div>`;
  return list.map((n) => {
    const ev = DB.events.find((e) => e.id === n.eventId);
    const cat = NOTE_CATS.find((c) => c.id === n.category);
    return `<button type="button" class="nitem ${UI.noteId === n.id ? 'on' : ''}" data-action="note-open" data-id="${n.id}">
      <strong class="clamp1">${cat ? cat.emoji + ' ' : ''}${esc(n.title || 'Ohne Titel')}</strong>
      <span class="clamp2 muted">${esc(n.body || '') || 'Kein Text'}</span>
      <span class="nmeta">${n.updated ? fmt(new Date(n.updated), { day: 'numeric', month: 'short' }) : ''}${ev ? ` · ${mainTag(ev).emoji} ${esc(ev.title)}` : ''}</span>
    </button>`;
  }).join('');
}
function viewNotes() {
  const mobile = isMobile();
  const note = DB.notes.find((n) => n.id === UI.noteId);
  const head = pageHead('Notizen', 'Kundenwünsche & Infos zu Terminen',
    `<button type="button" class="btn primary" data-action="note-new">${icon('plus')}<span>Notiz</span></button>`);
  const listPane = `<div class="notes-list card">
    <label class="search">${icon('search')}<input type="search" data-input="note-search" placeholder="Notizen durchsuchen" value="${esc(UI.noteSearch)}"></label>
    <div class="chips">${[{ id: 'all', name: 'Alle', emoji: '' }, ...NOTE_CATS].map((c) => `<button type="button" class="chip ${UI.noteFilter === c.id ? 'on' : ''}" data-action="note-filter" data-cat="${c.id}">${c.emoji} ${c.name}</button>`).join('')}</div>
    <div class="nlist" id="nlist">${noteListHtml()}</div>
  </div>`;
  const editor = note ? noteEditor(note, mobile) : `<div class="card note-pane-empty">${emptyState('📝', 'Notiz auswählen', 'Oder lege eine neue an – z. B. für einen Kundenwunsch beim Shooting oder eine Änderung in der Bildbearbeitung.', `<button type="button" class="btn primary" data-action="note-new">${icon('plus')} Neue Notiz</button>`)}</div>`;
  if (mobile) return note ? editor : head + listPane;
  return `${head}<div class="notes-layout">${listPane}<div class="note-pane">${editor}</div></div>`;
}
function noteEditor(n, mobile) {
  const evs = [...DB.events].sort((a, b) => parse(b.start) - parse(a.start));
  const linked = DB.events.find((e) => e.id === n.eventId);
  return `<div class="card note-editor" data-note="${n.id}">
    <div class="ne-top">
      ${mobile ? `<button type="button" class="link" data-action="note-back">${icon('left')} Notizen</button>` : `<span class="muted small" id="neSaved">${n.updated ? 'Bearbeitet ' + fmt(new Date(n.updated), { day: 'numeric', month: 'short' }) + ', ' + fmtTime(new Date(n.updated)) : ''}</span>`}
      <button type="button" class="btn icon-only danger-ghost" data-action="note-delete" data-id="${n.id}" aria-label="Notiz löschen">${icon('trash')}</button>
    </div>
    <input class="ne-title" data-input="note-field" data-field="title" placeholder="Titel" value="${esc(n.title || '')}">
    <div class="ne-meta">
      <div class="chips">${NOTE_CATS.map((c) => `<button type="button" class="chip ${n.category === c.id ? 'on' : ''}" data-action="note-cat" data-cat="${c.id}">${c.emoji} ${c.name}</button>`).join('')}</div>
      <div class="ne-link">${icon('calendar')}
        <select class="field" data-change="note-event"><option value="">Kein Termin verknüpft</option>
          ${evs.map((e) => `<option value="${e.id}" ${n.eventId === e.id ? 'selected' : ''}>${fmt(parse(e.start), { day: 'numeric', month: 'short', year: '2-digit' })} · ${esc(e.title)}</option>`).join('')}
        </select>
        ${linked ? `<button type="button" class="btn sm" data-action="open-event" data-id="${linked.id}">Öffnen</button>` : ''}
      </div>
    </div>
    <textarea class="ne-body" data-input="note-field" data-field="body" placeholder="Was wünscht sich der Kunde? Welche Bilder sollen anders bearbeitet werden? …">${esc(n.body || '')}</textarea>
  </div>`;
}
function newNote(preset = {}) {
  const n = { id: uid(), title: '', body: '', category: UI.noteFilter !== 'all' ? UI.noteFilter : 'wunsch', eventId: '', created: Date.now(), updated: Date.now(), ...preset };
  DB.notes.unshift(n);
  save();
  return n;
}
function pruneEmptyNotes(exceptId) {
  const before = DB.notes.length;
  DB.notes = DB.notes.filter((n) => n.id === exceptId || n.title.trim() || n.body.trim() || n.eventId);
  if (DB.notes.length !== before) save();
}

/* =========================================================
   VIEW: Finanzen
   ========================================================= */
function viewFinance() {
  const items = [...DB.finance].sort((a, b) => {
    if (!a.nextDue) return 1;
    if (!b.nextDue) return -1;
    return parse(a.nextDue) - parse(b.nextDue);
  });
  const monthly = DB.finance.filter((f) => f.kind !== 'tax' && f.amount && INTERVALS[f.interval]?.m).reduce((s, f) => s + f.amount / INTERVALS[f.interval].m, 0);
  const overdue = DB.finance.filter((f) => f.nextDue && dayDiff(parse(f.nextDue)) < 0).length;
  const vat = DB.finance.filter((f) => f.kind === 'tax' && f.nextDue).sort((a, b) => parse(a.nextDue) - parse(b.nextDue))[0];
  const nextAny = items.find((f) => f.nextDue);
  const tiles = `<div class="tiles">
    <div class="tile"><span class="muted">Fixkosten / Monat</span><strong>${money(monthly)}</strong><small class="muted">${money(monthly * 12)} im Jahr</small></div>
    <div class="tile"><span class="muted">Nächste Fälligkeit</span><strong>${nextAny ? esc(nextAny.name) : '–'}</strong><small class="muted">${nextAny ? fmt(parse(nextAny.nextDue), { weekday: 'short', day: 'numeric', month: 'long' }) + ' · ' + inDays(dayDiff(parse(nextAny.nextDue))) : 'Datum eintragen'}</small></div>
    <div class="tile ${vat && dayDiff(parse(vat.nextDue)) <= 7 ? 'warn' : ''}"><span class="muted">🧾 Umsatzsteuer</span><strong>${vat ? fmt(parse(vat.nextDue), { day: 'numeric', month: 'long' }) : '–'}</strong><small class="muted">${vat ? inDays(dayDiff(parse(vat.nextDue))) + ' · ' + INTERVALS[vat.interval].name : ''}</small></div>
    <div class="tile ${overdue ? 'danger' : ''}"><span class="muted">Überfällig</span><strong>${overdue}</strong><small class="muted">${overdue ? 'Bitte prüfen' : 'Alles im grünen Bereich'}</small></div>
  </div>`;
  const rows = items.map((f) => {
    const n = f.nextDue ? dayDiff(parse(f.nextDue)) : null;
    return `<div class="fin-row">
      <button type="button" class="fin-main" data-action="fin-edit" data-id="${f.id}">
        <span class="fin-ico ${f.kind}">${FIN_KINDS[f.kind]?.emoji || '💳'}</span>
        <span class="li-main"><strong>${esc(f.name)}</strong><span class="muted">${FIN_KINDS[f.kind]?.name || ''} · ${INTERVALS[f.interval]?.name || ''}${f.amount ? ' · ' + money(f.amount) : ''}</span></span>
        <span class="fin-due">${f.nextDue ? `<span class="due ${n < 0 ? 'over' : n <= 7 ? 'soon' : ''}">${inDays(n)}</span><small class="muted">${fmt(parse(f.nextDue), { day: 'numeric', month: 'short', year: 'numeric' })}</small>` : '<span class="due warn-outline">Datum fehlt</span>'}</span>
      </button>
      <div class="fin-actions">
        ${f.nextDue ? `<button type="button" class="btn sm" data-action="fin-paid" data-id="${f.id}">${icon('check')} Erledigt</button>
        <button type="button" class="btn sm icon-only" data-action="fin-export" data-id="${f.id}" title="Erinnerung in iPhone-Kalender" aria-label="Erinnerung in iPhone-Kalender">${icon('phone')}</button>` : `<button type="button" class="btn sm" data-action="fin-edit" data-id="${f.id}">Datum eintragen</button>`}
      </div>
    </div>`;
  }).join('');
  return `${pageHead('Finanzen', 'Erinnerungen an Steuern & Abbuchungen',
    `<button type="button" class="btn primary" data-action="fin-new">${icon('plus')}<span>Eintrag</span></button>`)}
    ${tiles}
    <section class="card"><div class="card-head"><h3>Erinnerungen</h3><span class="muted small">„Erledigt“ setzt das nächste Fälligkeitsdatum automatisch</span></div>
    <div class="fin-list">${rows || emptyState('💶', 'Keine Einträge', 'Lege Abos und Steuertermine an.')}</div></section>
    <p class="muted small hint">Tipp: Über ${icon('phone')} landet die Erinnerung inkl. Wiederholung und Alarm in deinem iPhone-Kalender – so wirst du auch erinnert, wenn die App geschlossen ist.</p>`;
}
function openFinanceForm(id) {
  const f = id ? DB.finance.find((x) => x.id === id) : null;
  FORM = { id: f?.id || null, kind: f?.kind || 'sub', interval: f?.interval || 'monthly', nextDue: f?.nextDue || '' };
  openModal(`
    <form data-form="finance" autocomplete="off">
      <div class="m-head"><button type="button" class="link" data-action="close-modal">Abbrechen</button><h3>${f ? esc(f.name) : 'Neuer Eintrag'}</h3><button type="submit" class="link strong">${f ? 'Fertig' : 'Hinzufügen'}</button></div>
      <div class="m-body">
        <div class="group">
          <input class="field-lg" name="name" placeholder="Name, z. B. Adobe Creative Cloud" value="${esc(f?.name || '')}" required>
          <div class="row"><span class="row-label">Betrag</span><input class="field amount" name="amount" inputmode="decimal" placeholder="0,00 €" value="${f?.amount != null ? String(f.amount).replace('.', ',') : ''}"></div>
        </div>
        <div class="group-label">Art</div>
        <div class="seg" data-seg="kind">${Object.entries(FIN_KINDS).map(([k, v]) => `<button type="button" class="${FORM.kind === k ? 'on' : ''}" data-action="fin-kind" data-val="${k}">${v.emoji} ${v.name}</button>`).join('')}</div>
        <p class="muted small tax-hint ${FORM.kind === 'tax' ? '' : 'hidden'}">Umsatzsteuer-Voranmeldung und Zahlung sind bis zum 10. des Folgemonats fällig (mit Dauerfristverlängerung einen Monat später).</p>
        <div class="group-label">Wiederholung</div>
        <div class="seg" data-seg="interval">${Object.entries(INTERVALS).map(([k, v]) => `<button type="button" class="${FORM.interval === k ? 'on' : ''}" data-action="fin-interval" data-val="${k}">${v.name}</button>`).join('')}</div>
        <div class="group">
          ${pickRow('nextDue', 'Nächste Fälligkeit')}
          <div class="row"><span class="row-label">Erinnerung</span><select class="field" name="remind">${[0, 1, 2, 3, 5, 7, 14].map((d) => `<option value="${d}" ${Number(f?.remind ?? 3) === d ? 'selected' : ''}>${d === 0 ? 'am selben Tag' : d + ' ' + (d === 1 ? 'Tag' : 'Tage') + ' vorher'}</option>`).join('')}</select></div>
        </div>
        <div class="group"><textarea name="note" rows="2" placeholder="Notiz, z. B. Konto, Kundennummer …">${esc(f?.note || '')}</textarea></div>
        ${f && f.history?.length ? `<div class="group"><div class="group-title">Verlauf</div>${f.history.slice(-8).reverse().map((h) => `<div class="row"><span>✓ ${fmt(parse(h.due), { day: 'numeric', month: 'short', year: 'numeric' })}</span><span class="muted">${h.amount ? money(h.amount) : ''} · erledigt ${fmt(new Date(h.paidAt), { day: 'numeric', month: 'short' })}</span></div>`).join('')}</div>` : ''}
        ${f ? `<div class="btn-col">
          ${f.nextDue ? `<button type="button" class="btn block" data-action="fin-export" data-id="${f.id}">${icon('phone')} Erinnerung in iPhone-Kalender</button>` : ''}
          <button type="button" class="btn danger block" data-action="fin-delete" data-id="${f.id}">${icon('trash')} Eintrag löschen</button></div>` : ''}
      </div>
    </form>`, 'sheet');
  PICK = { nextDue: { mode: () => 'date', get: () => FORM.nextDue, set: (v) => { FORM.nextDue = v.slice(0, 10); }, clearable: true, placeholder: 'Datum festlegen' } };
  refreshPick('nextDue');
}
function submitFinance(form) {
  const fd = new FormData(form);
  const old = FORM.id ? DB.finance.find((x) => x.id === FORM.id) : null;
  const obj = {
    id: FORM.id || uid(),
    name: String(fd.get('name') || '').trim() || 'Eintrag',
    kind: FORM.kind,
    amount: parseAmount(fd.get('amount')),
    interval: FORM.interval,
    nextDue: FORM.nextDue,
    remind: Number(fd.get('remind')) || 0,
    note: String(fd.get('note') || '').trim(),
    history: old?.history || [],
  };
  const i = DB.finance.findIndex((x) => x.id === obj.id);
  if (i >= 0) DB.finance[i] = obj; else DB.finance.push(obj);
  save(); closeModal(); render();
  toast('Gespeichert');
}

/* =========================================================
   Einstellungen / Backup
   ========================================================= */
function openSettings() {
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  openModal(`
    <div class="m-head"><span></span><h3>Daten, Sync & Export</h3><button type="button" class="link strong" data-action="close-modal">Fertig</button></div>
    <div class="m-body">
      <div class="group">
        <div class="group-title">🌗 Darstellung</div>
        <div class="seg theme-seg">${[['system', 'Automatisch'], ['light', '☀️ Hell'], ['dark', '🌙 Dunkel']].map(([k, n]) => `<button type="button" class="${themeSetting() === k ? 'on' : ''}" data-action="set-theme" data-theme="${k}">${n}</button>`).join('')}</div>
        <p class="muted small" style="margin-top:0">„Automatisch“ folgt der Einstellung deines iPhones bzw. Computers.</p>
      </div>
      ${syncSection()}
      <div class="group">
        <div class="group-title">📲 iPhone-Kalender</div>
        <p class="muted small">Exportiert alle kommenden Termine, Abgaben, Reel-Termine und Zahlungserinnerungen als Kalenderdatei.</p>
        <button type="button" class="btn block" data-action="export-all-ics">${icon('download')} Alles in Kalender exportieren</button>
      </div>
      <div class="group">
        <div class="group-title">💾 Backup</div>
        <p class="muted small">${syncReady() ? 'Deine Daten sind online gesichert. Zusätzlich kannst du hier eine Backup-Datei speichern.' : 'Deine Daten werden auf diesem Gerät gespeichert. Sichere sie regelmäßig oder übertrage sie so auf ein anderes Gerät.'}</p>
        <div class="btn-row">
          <button type="button" class="btn" data-action="export-json">${icon('download')} Backup speichern</button>
          <label class="btn">${icon('reset')} Backup laden<input type="file" accept="application/json,.json" data-change="import-json" hidden></label>
        </div>
      </div>
      ${standalone ? '' : `<div class="group">
        <div class="group-title">🏠 Als App installieren</div>
        <p class="muted small"><strong>iPhone:</strong> In Safari auf „Teilen“ tippen → „Zum Home-Bildschirm“. Danach startet die App mit deinem Logo im Vollbild.<br><strong>Computer:</strong> In Chrome/Edge in der Adressleiste auf das Installieren-Symbol klicken.</p>
      </div>`}
      <p class="muted small center">${DB.events.length} Termine · ${DB.notes.length} Notizen · ${DB.reels.length} Reels · ${DB.finance.length} Zahlungen</p>
    </div>`, 'sheet small');
  renderSyncBadge();
}
function importJSON(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const d = JSON.parse(reader.result);
      if (!d || !Array.isArray(d.events)) throw new Error('format');
      if (!confirm('Backup laden? Die aktuellen Daten auf diesem Gerät werden ersetzt.')) return;
      const def = defaults();
      for (const k of COLLS) if (!Array.isArray(d[k])) d[k] = def[k];
      d.deleted = { ...(DB.deleted || {}), ...(d.deleted || {}) };
      DB = d; save(); closeModal(); render();
      toast('Backup geladen');
    } catch (e) { toast('Datei konnte nicht gelesen werden'); }
  };
  reader.readAsText(file);
}

/* =========================================================
   Synchronisierung (Supabase)
   Daten liegen als ein JSON-Dokument pro Benutzer in der Tabelle
   orga_state. Beim Sync werden lokale und Online-Daten pro Eintrag
   zusammengeführt (neuere Änderung gewinnt), dann zurückgeschrieben.
   ========================================================= */
const CFG_KEY = 'swf-orga-cfg';
const AUTH_KEY = 'swf-orga-auth';
const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const SYNC = {
  status: 'off', // off | idle | syncing | error | offline
  error: '',
  lastSync: Number(localStorage.getItem('swf-orga-lastsync')) || 0,
  busy: false,
  pending: false,
  timer: null,
};
function syncConfig() {
  const file = window.ORGA_CONFIG || {};
  const local = readJSON(CFG_KEY) || {};
  const url = String(file.supabaseUrl || local.url || '').trim().replace(/\/+$/, '');
  const key = String(file.supabaseKey || local.key || '').trim();
  return url && key ? { url, key, fromFile: !!(file.supabaseUrl && file.supabaseKey) } : null;
}
const getSession = () => readJSON(AUTH_KEY);
const setSession = (s) => { if (s) localStorage.setItem(AUTH_KEY, JSON.stringify(s)); else localStorage.removeItem(AUTH_KEY); };
const syncReady = () => !!(syncConfig() && getSession());

function parseSession(j) {
  return {
    access_token: j.access_token,
    refresh_token: j.refresh_token,
    expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
    user: { id: j.user?.id, email: j.user?.email },
  };
}
function authError(j, status) {
  const m = String(j?.msg || j?.error_description || j?.message || j?.error || '');
  if (/invalid login credentials/i.test(m)) return 'E-Mail oder Passwort falsch.';
  if (/email not confirmed/i.test(m)) return 'Bitte zuerst den Link in der Bestätigungs-Mail anklicken.';
  if (/already registered|already exists/i.test(m)) return 'Für diese E-Mail gibt es schon ein Konto – bitte anmelden.';
  if (/signups? not allowed|signup is disabled/i.test(m)) return 'Neue Konten sind gesperrt. Bitte mit deinem bestehenden Konto anmelden.';
  if (/password/i.test(m) && /characters|short|weak/i.test(m)) return 'Das Passwort ist zu kurz (mindestens 6 Zeichen).';
  if (/invalid api key|no api key/i.test(m)) return 'Der Supabase-Schlüssel ist ungültig.';
  return m || `Fehler ${status}`;
}
async function authFetch(path, body) {
  const cfg = syncConfig();
  const r = await fetch(cfg.url + path, { method: 'POST', headers: { apikey: cfg.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(authError(j, r.status));
  return j;
}
async function signIn(email, password) {
  const j = await authFetch('/auth/v1/token?grant_type=password', { email, password });
  setSession(parseSession(j));
}
async function signUp(email, password) {
  const j = await authFetch('/auth/v1/signup', { email, password });
  if (j.access_token) { setSession(parseSession(j)); return 'in'; }
  return 'confirm';
}
function signOut() {
  setSession(null);
  SYNC.status = 'off';
  renderSyncBadge();
}
async function ensureToken() {
  const s = getSession();
  if (!s) throw new Error('Nicht angemeldet');
  if (s.expires_at * 1000 - Date.now() > 90e3) return s;
  const cfg = syncConfig();
  const r = await fetch(cfg.url + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: cfg.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status >= 400 && r.status < 500) { setSession(null); throw new Error('Sitzung abgelaufen – bitte neu anmelden.'); }
    throw new Error(authError(j, r.status));
  }
  const ns = parseSession(j);
  setSession(ns);
  return ns;
}
async function rest(path, opts = {}) {
  const s = await ensureToken();
  const cfg = syncConfig();
  const r = await fetch(cfg.url + '/rest/v1/' + path, {
    ...opts,
    headers: { apikey: cfg.key, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  const text = await r.text();
  const j = text ? JSON.parse(text) : null;
  if (!r.ok) {
    const err = new Error(j?.message || `Fehler ${r.status}`);
    err.status = r.status;
    err.code = j?.code;
    throw err;
  }
  return j;
}

// Schlüssel sortiert serialisieren (Postgres ordnet JSON-Schlüssel um)
function stableStringify(v) {
  if (Array.isArray(v)) return '[' + v.map(stableStringify).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + stableStringify(v[k])).join(',') + '}';
  return JSON.stringify(v);
}
const exportData = () => ({ version: 1, events: DB.events, notes: DB.notes, reels: DB.reels, packing: DB.packing, finance: DB.finance, deleted: DB.deleted });

function mergeData(local, remote) {
  const out = { version: 1, deleted: {} };
  const ld = local.deleted || {}, rd = remote.deleted || {};
  const cutoff = Date.now() - 90 * 864e5; // alte Lösch-Markierungen aufräumen
  for (const id of new Set([...Object.keys(ld), ...Object.keys(rd)])) {
    const t = Math.max(ld[id] || 0, rd[id] || 0);
    if (t > cutoff) out.deleted[id] = t;
  }
  const newer = (a, b) => ((a._u || 0) !== (b._u || 0) ? ((a._u || 0) > (b._u || 0) ? a : b) : (a.id < b.id ? a : b));
  for (const c of COLLS) {
    const L = Array.isArray(local[c]) ? local[c] : [];
    const R = Array.isArray(remote[c]) ? remote[c] : [];
    const map = new Map();
    const order = [];
    for (const it of R) { if (it && it.id != null && !map.has(it.id)) { map.set(it.id, it); order.push(it.id); } }
    for (const it of L) {
      if (!it || it.id == null) continue;
      if (map.has(it.id)) map.set(it.id, newer(map.get(it.id), it));
      else { map.set(it.id, it); order.push(it.id); }
    }
    let list = order.map((id) => map.get(id)).filter((it) => !(out.deleted[it.id] >= (it._u || 0)));
    // Startdaten, die auf zwei Geräten mit verschiedenen IDs angelegt wurden, zusammenlegen
    if (c === 'packing' || c === 'finance') {
      const byName = new Map();
      const keep = [];
      for (const it of list) {
        const nk = (it.name || '').trim().toLowerCase() + '|' + (c === 'packing' ? it.group || '' : '');
        const prev = byName.get(nk);
        if (!prev) { byName.set(nk, it); keep.push(it); continue; }
        const win = newer(prev, it), lose = win === prev ? it : prev;
        out.deleted[lose.id] = Math.max(out.deleted[lose.id] || 0, lose._u || 0, Date.now());
        byName.set(nk, win);
        keep[keep.indexOf(prev)] = win;
      }
      list = keep;
    }
    out[c] = list;
  }
  return out;
}
function applyMerged(merged) {
  const before = stableStringify(exportData());
  for (const c of COLLS) DB[c] = merged[c];
  DB.deleted = merged.deleted;
  buildSnap();
  writeLocal();
  if (stableStringify(exportData()) !== before) softRender();
}
// nach Online-Änderungen neu zeichnen, aber nicht während man tippt
function softRender() {
  const ae = document.activeElement;
  if ($('.modal-ov') || (ae && ae.matches('input, textarea, select'))) { SYNC.renderPending = true; return; }
  SYNC.renderPending = false;
  render();
}

function scheduleSync(delay = 1500) {
  if (!syncReady()) return;
  clearTimeout(SYNC.timer);
  SYNC.timer = setTimeout(syncNow, delay);
}
async function syncNow() {
  if (!syncReady()) { SYNC.status = 'off'; renderSyncBadge(); return; }
  if (SYNC.busy) { SYNC.pending = true; return; }
  if (!navigator.onLine) { SYNC.status = 'offline'; renderSyncBadge(); return; }
  SYNC.busy = true;
  SYNC.status = 'syncing';
  renderSyncBadge();
  try {
    const uidStr = getSession().user.id;
    let done = false;
    for (let attempt = 0; attempt < 5 && !done; attempt++) {
      const rows = await rest('orga_state?select=data,version');
      const row = rows && rows[0];
      if (row) {
        applyMerged(mergeData(exportData(), row.data || {}));
        if (stableStringify(exportData()) === stableStringify(row.data || {})) { done = true; break; }
        // nur schreiben, wenn sich die Online-Version seit dem Lesen nicht geändert hat
        const res = await rest(`orga_state?user_id=eq.${uidStr}&version=eq.${row.version}`, {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ data: exportData(), version: row.version + 1, updated_at: new Date().toISOString() }),
        });
        if (res && res.length) done = true; // sonst: anderes Gerät war schneller → neu lesen
      } else {
        try {
          await rest('orga_state', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ user_id: uidStr, data: exportData(), version: 1 }) });
          done = true;
        } catch (e) {
          if (e.status !== 409 && e.code !== '23505') throw e; // Zeile wurde gerade angelegt → neu lesen
        }
      }
    }
    if (!done) throw new Error('Zu viele gleichzeitige Änderungen – versuche es gleich nochmal.');
    SYNC.status = 'idle';
    SYNC.error = '';
    SYNC.lastSync = Date.now();
    localStorage.setItem('swf-orga-lastsync', String(SYNC.lastSync));
  } catch (e) {
    SYNC.status = navigator.onLine ? 'error' : 'offline';
    SYNC.error = /relation .*orga_state|does not exist|PGRST205|schema cache/i.test(e.message) ? 'Tabelle „orga_state“ fehlt – bitte das SQL aus supabase-setup.sql in Supabase ausführen.' : (e.message || 'Unbekannter Fehler');
    if (!getSession()) SYNC.status = 'off';
  } finally {
    SYNC.busy = false;
    renderSyncBadge();
    if (SYNC.pending) { SYNC.pending = false; scheduleSync(300); }
  }
}
function syncLabel() {
  if (!syncConfig()) return { cls: 'off', text: 'Nur auf diesem Gerät' };
  if (!getSession()) return { cls: 'off', text: 'Sync: nicht angemeldet' };
  if (SYNC.status === 'syncing') return { cls: 'busy', text: 'Synchronisiere …' };
  if (SYNC.status === 'offline') return { cls: 'warn', text: 'Offline – wird später synchronisiert' };
  if (SYNC.status === 'error') return { cls: 'err', text: 'Sync-Fehler' };
  if (!SYNC.lastSync) return { cls: 'busy', text: 'Verbinde …' };
  const m = Math.round((Date.now() - SYNC.lastSync) / 6e4);
  return { cls: 'ok', text: m < 1 ? 'Synchronisiert' : `Synchronisiert vor ${m < 60 ? m + ' Min.' : Math.round(m / 60) + ' Std.'}` };
}
function renderSyncBadge() {
  const l = syncLabel();
  const b = $('#syncBadge');
  if (b) { b.className = 'sync-badge ' + l.cls; b.innerHTML = `<i></i><span>${esc(l.text)}</span>`; b.title = SYNC.error || l.text; }
  $$('.sync-dot').forEach((d) => { d.className = 'sync-dot ' + l.cls; });
  const line = $('#syncStatusLine');
  if (line) line.innerHTML = `<span class="sync-badge ${l.cls}"><i></i><span>${esc(l.text)}</span></span>${SYNC.error && SYNC.status === 'error' ? `<p class="sync-err">${esc(SYNC.error)}</p>` : ''}`;
}
function syncSection() {
  const cfg = syncConfig();
  const s = getSession();
  if (!cfg) {
    return `<div class="group" data-sync-section>
      <div class="group-title">☁️ Synchronisierung</div>
      <p class="muted small">Damit Computer und iPhone dieselben Daten haben, verbinde die App mit deinem kostenlosen Supabase-Projekt (Anleitung in SYNC-ANLEITUNG.md). Trage dann hier die Projekt-URL und den „anon / publishable“ Schlüssel ein.</p>
      <form data-form="sync-config" class="sync-form">
        <input class="field boxed" name="url" placeholder="https://xxxx.supabase.co" autocomplete="off" required>
        <input class="field boxed" name="key" placeholder="anon / publishable key" autocomplete="off" required>
        <button type="submit" class="btn primary">Verbinden</button>
      </form>
    </div>`;
  }
  if (!s) {
    return `<div class="group" data-sync-section>
      <div class="group-title">☁️ Synchronisierung</div>
      <p class="muted small">Melde dich auf jedem Gerät mit demselben Konto an. Vorhandene Daten auf diesem Gerät werden dabei mit den Online-Daten zusammengeführt – es geht nichts verloren.</p>
      <form data-form="sync-login" class="sync-form">
        <input class="field boxed" type="email" name="email" placeholder="E-Mail" autocomplete="username" required>
        <input class="field boxed" type="password" name="password" placeholder="Passwort (mind. 6 Zeichen)" autocomplete="current-password" minlength="6" required>
        <div class="btn-row">
          <button type="submit" class="btn primary" name="mode" value="in">Anmelden</button>
          <button type="submit" class="btn" name="mode" value="up">Konto erstellen</button>
        </div>
        <p class="sync-err hidden" id="syncFormErr"></p>
      </form>
      ${cfg.fromFile ? '' : `<button type="button" class="link small" data-action="sync-reset-config">Andere Supabase-Verbindung eintragen</button>`}
    </div>`;
  }
  return `<div class="group" data-sync-section>
    <div class="group-title">☁️ Synchronisierung</div>
    <div class="row"><span class="row-label">Konto</span><span class="muted">${esc(s.user?.email || '')}</span></div>
    <div class="row"><span class="row-label">Status</span><div id="syncStatusLine"></div></div>
    <div class="btn-row">
      <button type="button" class="btn" data-action="sync-now">${icon('reset')} Jetzt synchronisieren</button>
      <button type="button" class="btn danger-ghost" data-action="sync-logout">Abmelden</button>
    </div>
  </div>`;
}

/* =========================================================
   Rendering & Navigation
   ========================================================= */
function renderNav() {
  const html = NAV.map((n) => `<a href="#/${n.id}" class="nav-link" data-nav="${n.id}">${icon(n.icon)}<span>${n.name}</span></a>`).join('');
  $('#sideNav').innerHTML = html;
  $('#tabBar').innerHTML = html;
  $$('[data-icon]').forEach((el) => { el.outerHTML = icon(el.dataset.icon); });
  $('#sideToday').textContent = fmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long' });
}
const VIEWS = { home: viewHome, termine: viewCalendar, packliste: viewPacking, reels: viewReels, notizen: viewNotes, finanzen: viewFinance };
function render() {
  const v = VIEWS[UI.view] ? UI.view : 'home';
  $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === v));
  const main = $('#main');
  main.className = `view-${v}${v === 'notizen' && UI.noteId && isMobile() ? ' note-open' : ''}`;
  main.innerHTML = VIEWS[v]();
  if (v === 'termine') {
    const sc = $('#tgScroll');
    if (sc) {
      if (UI.scrollToMorning) { sc.scrollTop = 7 * hourPx(); UI.scrollToMorning = false; }
      else if (UI.lastScroll != null) sc.scrollTop = UI.lastScroll;
      sc.addEventListener('scroll', () => { UI.lastScroll = sc.scrollTop; }, { passive: true });
    }
  }
}
function go(view) {
  if (location.hash !== '#/' + view) location.hash = '#/' + view;
  else { UI.view = view; render(); }
}
function onHash() {
  const v = (location.hash.replace(/^#\/?/, '') || 'home').split('?')[0];
  const changed = UI.view !== v;
  UI.view = VIEWS[v] ? v : 'home';
  if (changed && UI.view === 'termine') UI.scrollToMorning = true;
  if (changed && UI.view !== 'notizen') pruneEmptyNotes();
  if (changed) closeModal();
  render();
  if (changed) window.scrollTo(0, 0);
}

/* =========================================================
   Aktionen
   ========================================================= */
const ACTIONS = {
  'close-modal': () => closeModal(),
  'settings': () => openSettings(),
  'new-event': (el) => openEventForm(null, el.dataset.date ? { date: el.dataset.date } : (UI.view === 'termine' && UI.calMode !== 'week' ? { date: toDateStr(UI.calDate) } : {})),
  'open-event': (el) => openEventDetail(el.dataset.id),
  'edit-event': (el) => openEventForm(el.dataset.id),
  'delete-event': (el) => {
    const e = DB.events.find((x) => x.id === el.dataset.id);
    if (!e || !confirm(`„${e.title}“ wirklich löschen?`)) return;
    DB.events = DB.events.filter((x) => x.id !== e.id);
    DB.notes.forEach((n) => { if (n.eventId === e.id) n.eventId = ''; });
    save(); closeModal(); render(); toast('Termin gelöscht');
  },
  'export-event': (el) => {
    const e = DB.events.find((x) => x.id === el.dataset.id);
    if (!e) return;
    downloadICS(`${slug(e.title)}.ics`, buildICS(eventVevents(e)));
  },
  'detail-correction': (el) => {
    const e = DB.events.find((x) => x.id === el.dataset.id);
    if (!e) return;
    e.correction = Number(el.dataset.val);
    save();
    $$('[data-action="detail-correction"]').forEach((b) => b.classList.toggle('on', b === el));
    render();
  },
  'detail-add-note': (el) => {
    const ta = $('#quickNote');
    const text = ta?.value.trim();
    if (!text) { ta?.focus(); return; }
    const e = DB.events.find((x) => x.id === el.dataset.id);
    const first = text.split('\n')[0];
    newNote({ title: first.length > 48 ? first.slice(0, 45) + '…' : first, body: text, eventId: e.id, category: (e.tags || []).includes('edit') ? 'edit' : 'wunsch' });
    openEventDetail(e.id);
    render();
    toast('Notiz gespeichert');
  },
  'cal-mode': (el) => { UI.calMode = el.dataset.mode; UI.scrollToMorning = true; render(); },
  'cal-today': () => { UI.calDate = new Date(); UI.scrollToMorning = true; render(); },
  'cal-prev': () => shiftCal(-1),
  'cal-next': () => shiftCal(1),
  'goto-day': (el) => { UI.calDate = parse(el.dataset.date); UI.calMode = 'day'; UI.scrollToMorning = true; go('termine'); },
  'month-cell': (el) => {
    UI.calDate = parse(el.dataset.date);
    if (!isMobile()) { UI.calMode = 'day'; UI.scrollToMorning = true; }
    render();
  },
  // Formular: Termin
  'toggle-tag': (el) => {
    const t = el.dataset.tag;
    FORM.tags.has(t) ? FORM.tags.delete(t) : FORM.tags.add(t);
    el.classList.toggle('on', FORM.tags.has(t));
    $('.edit-only')?.classList.toggle('hidden', !FORM.tags.has('edit'));
    $('.reel-only')?.classList.toggle('hidden', !FORM.tags.has('reel'));
  },
  'form-reel-stage': (el) => {
    FORM.reelStage = el.dataset.val;
    $$('[data-action="form-reel-stage"]').forEach((b) => b.classList.toggle('on', b === el));
  },
  'form-correction': (el) => {
    FORM.correction = Number(el.dataset.val);
    $$('[data-action="form-correction"]').forEach((b) => b.classList.toggle('on', b === el));
  },
  'pick': (el) => togglePicker(el.dataset.key, el.dataset.part),
  'pick-clear': (el) => { PICK[el.dataset.key].set(''); closePickers(); refreshPick(el.dataset.key); },
  'mc-nav': (el) => {
    const host = el.closest('.pick-host');
    const [y, m] = el.closest('.minical').dataset.month.split('-').map(Number);
    host.innerHTML = miniCal(el.dataset.key, new Date(y, m - 1 + Number(el.dataset.dir), 1));
  },
  'mc-day': (el) => {
    const p = PICK[el.dataset.key];
    const cur = p.get();
    const time = cur && cur.includes('T') ? cur.slice(11) : '10:00';
    p.set(p.kind === 'datetime' ? `${el.dataset.date}T${time}` : el.dataset.date);
    closePickers();
    refreshPick(el.dataset.key);
  },
  // Packliste
  'pack-toggle': (el) => {
    const i = DB.packing.find((x) => x.id === el.dataset.id);
    if (!i) return;
    i.checked = !i.checked;
    navigator.vibrate?.(8);
    save(); render();
  },
  'pack-delete': (el, ev) => {
    ev.stopPropagation();
    DB.packing = DB.packing.filter((x) => x.id !== el.dataset.id);
    save(); render();
  },
  'pack-reset': () => {
    if (!DB.packing.some((i) => i.checked)) { toast('Nichts abgehakt'); return; }
    if (!confirm('Alle Haken der Packliste entfernen?')) return;
    DB.packing.forEach((i) => (i.checked = false));
    save(); render(); toast('Packliste zurückgesetzt');
  },
  'pack-edit': () => { UI.packEdit = !UI.packEdit; render(); },
  // Reels
  'reel-new': (el) => openReelForm(null, el.dataset.stage),
  'reel-open': (el) => openReelForm(el.dataset.id),
  'reel-advance': (el, ev) => {
    ev.stopPropagation();
    const r = DB.reels.find((x) => x.id === el.dataset.id);
    const i = STAGES.findIndex((s) => s.id === r.stage);
    if (i < STAGES.length - 1) {
      r.stage = STAGES[i + 1].id;
      if (r.stage === 'done' && !r.publishDate) r.publishDate = toDateStr(new Date());
      save(); render(); toast(`${STAGES[i + 1].emoji} ${STAGES[i + 1].name}`);
    }
  },
  'reel-plat': (el) => {
    const p = el.dataset.p;
    FORM.platforms.has(p) ? FORM.platforms.delete(p) : FORM.platforms.add(p);
    el.classList.toggle('on', FORM.platforms.has(p));
  },
  'reel-stage': (el) => {
    FORM.stage = el.dataset.stage;
    $$('[data-action="reel-stage"]').forEach((b) => b.classList.toggle('on', b === el));
  },
  'reel-add-event': (el) => {
    const { obj } = persistReel(el.closest('form'));
    save(); render();
    const st = STAGES.find((x) => x.id === el.dataset.stage);
    const preset = { reelId: obj.id, reelStage: st.id, title: `${REEL_EV_TITLE[st.id]}: ${obj.title}` };
    if (obj[st.dateKey]) preset.date = obj[st.dateKey];
    openEventForm(null, preset);
  },
  'reel-delete': (el) => {
    if (!confirm('Produktion löschen? Verknüpfte Termine bleiben im Kalender.')) return;
    DB.events.forEach((e) => { if (e.reelId === el.dataset.id) { e.reelId = ''; e.reelStage = ''; } });
    DB.reels = DB.reels.filter((x) => x.id !== el.dataset.id);
    save(); closeModal(); render(); toast('Produktion gelöscht');
  },
  'reel-export': (el) => {
    const r = DB.reels.find((x) => x.id === el.dataset.id);
    const lines = [...reelEvents(r.id).flatMap(eventVevents), ...reelVevents(r)];
    if (!lines.length) { toast('Erst ein Datum festlegen'); return; }
    downloadICS(`reel-${slug(r.title)}.ics`, buildICS(lines));
  },
  // Notizen
  'note-new': () => {
    pruneEmptyNotes();
    const n = newNote();
    UI.noteId = n.id;
    if (UI.view !== 'notizen') go('notizen'); else render();
    setTimeout(() => $('.ne-title')?.focus(), 50);
  },
  'note-open': (el) => {
    const id = el.dataset.id;
    pruneEmptyNotes(id);
    UI.noteId = id;
    if ($('.modal-ov')) closeModal();
    if (UI.view !== 'notizen') go('notizen'); else render();
  },
  'note-back': () => { pruneEmptyNotes(); UI.noteId = null; render(); },
  'note-delete': (el) => {
    const n = DB.notes.find((x) => x.id === el.dataset.id);
    if (n && (n.title || n.body) && !confirm('Notiz löschen?')) return;
    DB.notes = DB.notes.filter((x) => x.id !== el.dataset.id);
    UI.noteId = null;
    save(); render();
  },
  'note-filter': (el) => { UI.noteFilter = el.dataset.cat; render(); },
  'note-cat': (el) => {
    const n = DB.notes.find((x) => x.id === UI.noteId);
    if (!n) return;
    n.category = el.dataset.cat; n.updated = Date.now();
    save(); render();
  },
  // Finanzen
  'fin-new': () => openFinanceForm(null),
  'fin-edit': (el) => openFinanceForm(el.dataset.id),
  'fin-kind': (el) => {
    FORM.kind = el.dataset.val;
    $$('[data-action="fin-kind"]').forEach((b) => b.classList.toggle('on', b === el));
    $('.tax-hint')?.classList.toggle('hidden', FORM.kind !== 'tax');
    if (FORM.kind === 'tax' && !FORM.nextDue) { FORM.nextDue = nextVatDue(FORM.interval === 'monthly' ? 'monthly' : 'quarterly'); refreshPick('nextDue'); }
  },
  'fin-interval': (el) => {
    FORM.interval = el.dataset.val;
    $$('[data-action="fin-interval"]').forEach((b) => b.classList.toggle('on', b === el));
  },
  'fin-paid': (el) => {
    const f = DB.finance.find((x) => x.id === el.dataset.id);
    if (!f || !f.nextDue) return;
    f.history = f.history || [];
    f.history.push({ due: f.nextDue, amount: f.amount, paidAt: Date.now() });
    const m = INTERVALS[f.interval]?.m || 0;
    f.nextDue = m ? addMonths(f.nextDue, m) : '';
    save(); render();
    toast(m ? `Erledigt ✓ · nächste Fälligkeit ${fmt(parse(f.nextDue), { day: 'numeric', month: 'short' })}` : 'Erledigt ✓');
  },
  'fin-export': (el) => {
    const f = DB.finance.find((x) => x.id === el.dataset.id);
    if (!f?.nextDue) return;
    downloadICS(`${slug(f.name)}.ics`, buildICS(financeVevents(f)));
  },
  'fin-delete': (el) => {
    if (!confirm('Eintrag löschen?')) return;
    DB.finance = DB.finance.filter((x) => x.id !== el.dataset.id);
    save(); closeModal(); render();
  },
  'set-theme': (el) => setTheme(el.dataset.theme),
  // Synchronisierung
  'sync-now': () => syncNow(),
  'sync-logout': () => {
    if (!confirm('Abmelden? Die Daten bleiben auf diesem Gerät erhalten, werden aber nicht mehr synchronisiert.')) return;
    signOut();
    openSettings();
  },
  'sync-reset-config': () => { localStorage.removeItem(CFG_KEY); signOut(); openSettings(); },
  // Backup
  'export-json': () => downloadBlob(`orga-backup-${toDateStr(new Date())}.json`, JSON.stringify(DB, null, 2), 'application/json'),
  'export-all-ics': () => {
    const now = startOfDay(new Date());
    const lines = [
      ...DB.events.filter((e) => parse(e.end) >= now || (e.deadline && parse(e.deadline) >= now)).flatMap(eventVevents),
      ...DB.reels.filter((r) => r.stage !== 'done').flatMap(reelVevents),
      ...DB.finance.flatMap(financeVevents),
    ];
    if (!lines.length) { toast('Nichts zu exportieren'); return; }
    downloadICS('sam-winkler-orga.ics', buildICS(lines));
  },
};
function shiftCal(dir) {
  const d = new Date(UI.calDate);
  if (UI.calMode === 'day') d.setDate(d.getDate() + dir);
  else if (UI.calMode === 'week') d.setDate(d.getDate() + 7 * dir);
  else { d.setDate(1); d.setMonth(d.getMonth() + dir); }
  UI.calDate = d;
  render();
}

/* ---------- Globale Events ---------- */
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (el) {
    const fn = ACTIONS[el.dataset.action];
    if (fn) { ev.preventDefault(); fn(el, ev); }
    return;
  }
  // Klick in freie Fläche der Zeitleiste → neuer Termin zu dieser Uhrzeit
  const col = ev.target.closest('.tg-col');
  if (col && ev.target === col) {
    const H = hourPx();
    const y = ev.clientY - col.getBoundingClientRect().top;
    const d = parse(col.dataset.date);
    d.setMinutes(Math.max(0, Math.floor((y / H) * 2) * 30));
    openEventForm(null, { start: toLocal(d), end: toLocal(new Date(d.getTime() + 2 * 3600e3)) });
  }
});
let locTimer = null, noteTimer = null;
document.addEventListener('input', (ev) => {
  const el = ev.target;
  const k = el.dataset.input;
  if (k === 'location') {
    clearTimeout(locTimer);
    locTimer = setTimeout(() => {
      const q = el.value.trim();
      const box = $('#mapBox'), link = $('#mapsLink');
      if (!box) return;
      box.classList.toggle('hidden', !q);
      link.classList.toggle('hidden', !q);
      if (q) { box.innerHTML = `<iframe src="${embedUrl(q)}" loading="lazy" title="Karte"></iframe>`; link.href = mapsUrl(q); }
      else box.innerHTML = '';
    }, 700);
  } else if (k === 'note-search') {
    UI.noteSearch = el.value;
    $('#nlist').innerHTML = noteListHtml();
  } else if (k === 'note-field') {
    const n = DB.notes.find((x) => x.id === UI.noteId);
    if (!n) return;
    n[el.dataset.field] = el.value;
    n.updated = Date.now();
    saveSoon();
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
      const l = $('#nlist');
      if (l) l.innerHTML = noteListHtml();
      const s = $('#neSaved');
      if (s) s.textContent = 'Gespeichert ✓';
    }, 300);
  }
});
document.addEventListener('change', (ev) => {
  const el = ev.target;
  const k = el.dataset.change;
  if (k === 'allday') {
    FORM.allDay = el.checked;
    closePickers();
    refreshPick('start'); refreshPick('end');
  } else if (k === 'note-event') {
    const n = DB.notes.find((x) => x.id === UI.noteId);
    if (!n) return;
    n.eventId = el.value; n.updated = Date.now();
    save(); render();
  } else if (k === 'import-json' && el.files?.[0]) {
    importJSON(el.files[0]);
    el.value = '';
  }
});
document.addEventListener('submit', (ev) => {
  const f = ev.target;
  const k = f.dataset.form;
  if (!k) return;
  ev.preventDefault();
  if (k === 'event') submitEvent(f);
  else if (k === 'reel') submitReel(f);
  else if (k === 'finance') submitFinance(f);
  else if (k === 'sync-config') {
    const fd = new FormData(f);
    let url = String(fd.get('url') || '').trim().replace(/\/+$/, '');
    if (url && !/^https?:\/\//.test(url)) url = 'https://' + url;
    localStorage.setItem(CFG_KEY, JSON.stringify({ url, key: String(fd.get('key') || '').trim() }));
    openSettings();
  } else if (k === 'sync-login') {
    const fd = new FormData(f);
    const mode = ev.submitter?.value || 'in';
    const email = String(fd.get('email') || '').trim(), password = String(fd.get('password') || '');
    const err = $('#syncFormErr');
    const btns = $$('button', f);
    btns.forEach((b) => (b.disabled = true));
    err.classList.add('hidden');
    (mode === 'up' ? signUp(email, password) : signIn(email, password).then(() => 'in'))
      .then((res) => {
        if (res === 'confirm') {
          err.textContent = 'Fast geschafft: Bestätige die E-Mail, die Supabase dir geschickt hat, und melde dich dann hier an.';
          err.classList.remove('hidden');
          err.classList.add('ok');
          btns.forEach((b) => (b.disabled = false));
          return;
        }
        toast('Angemeldet – synchronisiere …');
        openSettings();
        syncNow();
      })
      .catch((e) => {
        err.textContent = e.message || 'Anmeldung fehlgeschlagen';
        err.classList.remove('hidden', 'ok');
        btns.forEach((b) => (b.disabled = false));
      });
  }
  else if (k === 'pack-add') {
    const fd = new FormData(f);
    const name = String(fd.get('name') || '').trim();
    if (!name) return;
    DB.packing.push({ id: uid(), name, group: String(fd.get('group') || 'Zubehör'), checked: false });
    save(); render();
    setTimeout(() => $('.pack-add [name="name"]')?.focus(), 30);
  }
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    if (OPEN_PICK) closePickers();
    else if ($('.modal-ov')) closeModal();
  }
});
let lastMobile = isMobile();
window.addEventListener('resize', () => {
  const m = isMobile();
  if (m !== lastMobile) { lastMobile = m; if (!$('.modal-ov')) render(); }
});
window.addEventListener('hashchange', onHash);
window.addEventListener('storage', (e) => { if (e.key === KEY) { DB = load(); buildSnap(); if (!$('.modal-ov')) render(); } });
// Sync bei Rückkehr in die App, bei Internet-Verbindung und regelmäßig
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') scheduleSync(200); });
window.addEventListener('online', () => scheduleSync(200));
window.addEventListener('offline', () => { if (syncReady()) { SYNC.status = 'offline'; renderSyncBadge(); } });
setInterval(() => { if (document.visibilityState === 'visible') scheduleSync(0); else renderSyncBadge(); }, 45000);
// aufgeschobenes Neuzeichnen nachholen, sobald man fertig getippt bzw. das Fenster geschlossen hat
document.addEventListener('focusout', () => setTimeout(() => { if (SYNC.renderPending) softRender(); }, 300));

// Jetzt-Linie und Startseite regelmäßig aktualisieren
setInterval(() => {
  const now = new Date();
  const line = $('.now-line');
  if (line) line.style.top = `${((now.getHours() * 60 + now.getMinutes()) / 60) * hourPx()}px`;
  if (UI.view === 'home' && !$('.modal-ov') && !document.activeElement?.matches('input,textarea')) render();
}, 60000);

/* ---------- Start ---------- */
renderNav();
onHash();
renderSyncBadge();
if (syncReady()) syncNow();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
