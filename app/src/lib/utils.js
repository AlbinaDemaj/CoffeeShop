import { locations, options } from "../data/menu";

export const money = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n || 0);
export const round2 = (n) => Math.round(n * 100) / 100;
export const pad = (n) => String(n).padStart(2, "0");
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fmtTime = (d) => new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(d));
export const fmtDate = (d, o = { month: "short", day: "numeric" }) => new Intl.DateTimeFormat("en-US", o).format(new Date(d));
export const fmtDateTime = (d) => `${fmtDate(d)}, ${fmtTime(d)}`;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const code = (n = 6) => Array.from({ length: n }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");
export const byId = (list, id) => list.find((x) => x.id === id);

/* ---------- customisation ---------- */

/** Option groups for an item; drinks that can be taken black get a "No milk" choice. */
export function groupsFor(item) {
  return item.opts.map((k) => {
    const g = options[k];
    if (k === "milk" && item.milkOptional) return { key: k, ...g, choices: [["none", "No milk", 0], ...g.choices], default: "none" };
    return { key: k, ...g };
  });
}

export function defaultConfig(item) {
  const c = {};
  groupsFor(item).forEach((g) => (c[g.key] = Array.isArray(g.default) ? [...g.default] : g.default));
  return { ...c, ...(item.defaults || {}) };
}

export function unitPrice(item, config) {
  let p = item.price;
  groupsFor(item).forEach((g) => {
    const v = config[g.key];
    if (g.type === "one") p += g.choices.find(([id]) => id === v)?.[2] || 0;
    if (g.type === "many") (v || []).forEach((id) => (p += g.choices.find(([x]) => x === id)?.[2] || 0));
    if (g.type === "count") p += (v || 0) * g.price;
  });
  return round2(p);
}

/** Short human summary of non-default choices, e.g. "Large · Oat · +1 shot · Vanilla". */
export function describe(item, config) {
  const out = [];
  groupsFor(item).forEach((g) => {
    const v = config[g.key];
    if (g.type === "one") {
      const c = g.choices.find(([id]) => id === v);
      if (!c) return;
      if (["size", "weight", "grind"].includes(g.key) || v !== g.default || (item.defaults && item.defaults[g.key] === v)) out.push(g.key === "size" ? c[1].split(" ·")[0] : g.key === "sweet" ? `${c[1]} sweet`.replace("None sweet", "Unsweetened") : c[1]);
    }
    if (g.type === "many") (v || []).forEach((id) => out.push(g.choices.find(([x]) => x === id)?.[1]));
    if (g.type === "count" && v) out.push(`+${v} shot${v > 1 ? "s" : ""}`);
  });
  return out.filter(Boolean).join(" · ");
}

export const lineKey = (id, config) => `${id}|${JSON.stringify(config)}`;

/* ---------- opening hours & pickup ---------- */

export const loc = (id) => byId(locations, id) || locations[0];
export const hoursOn = (l, d = new Date()) => l.hours[new Date(d).getDay()];
export function isOpen(l, now = new Date()) {
  const h = hoursOn(l, now);
  const m = now.getHours() + now.getMinutes() / 60;
  return Boolean(h) && m >= h[0] && m < h[1] - 0.25;
}

/** Minutes until a new order is ready, from the queue at that café. */
export function prepMinutes(orders, locId, busy = false, items = 1) {
  const queue = orders.filter((o) => o.location === locId && ["received", "brewing"].includes(o.status)).reduce((s, o) => s + o.lines.reduce((a, l) => a + (l.drink ? l.qty : 0), 0), 0);
  return Math.min(45, 4 + Math.ceil(queue * 1.5) + Math.max(0, items - 1) + (busy ? 10 : 0));
}

/** Pickup choices: ASAP (if open) plus 10-minute slots for the rest of today, or tomorrow's opening hours. */
export function pickupSlots(l, now = new Date(), minLead = 10) {
  const slots = [];
  const make = (day) => {
    const h = hoursOn(l, day);
    if (!h) return;
    const start = new Date(day);
    start.setHours(h[0], 0, 0, 0);
    const end = new Date(day);
    end.setHours(h[1], 0, 0, 0);
    end.setMinutes(end.getMinutes() - 15);
    const earliest = new Date(now.getTime() + minLead * 60000);
    let t = new Date(Math.max(start, earliest));
    t.setSeconds(0, 0);
    t.setMinutes(Math.ceil(t.getMinutes() / 10) * 10);
    for (; t <= end; t = new Date(t.getTime() + 10 * 60000)) slots.push(t.getTime());
  };
  make(now);
  if (slots.length < 4) {
    const tm = new Date(now);
    tm.setDate(tm.getDate() + 1);
    tm.setHours(0, 0, 0, 0);
    make(tm);
  }
  return slots;
}

export const ORDER_FLOW = ["received", "brewing", "ready", "collected"];
export const ORDER_LABEL = { received: "Order received", brewing: "Being made", ready: "Ready for pickup", collected: "Collected", cancelled: "Cancelled" };

/* ---------- validation ---------- */

export const validators = {
  name: (v) => (String(v || "").trim().length >= 2 ? "" : "Please enter your name."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim()) ? "" : "Enter a valid email address."),
  phone: (v) => (/^\+?[\d\s().-]{8,20}$/.test(String(v || "").trim()) ? "" : "Enter a valid phone number."),
  card: (v) => {
    const d = String(v || "").replace(/\s+/g, "");
    if (!/^\d{13,19}$/.test(d)) return "Enter a valid card number.";
    let sum = 0;
    let dbl = false;
    for (let i = d.length - 1; i >= 0; i--) {
      let n = Number(d[i]);
      if (dbl && (n *= 2) > 9) n -= 9;
      sum += n;
      dbl = !dbl;
    }
    return sum % 10 === 0 ? "" : "That card number doesn't look right.";
  },
  expiry: (v) => {
    const m = String(v || "").match(/^(\d{2})\s*\/\s*(\d{2})$/);
    if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) return "Use MM/YY.";
    return new Date(2000 + Number(m[2]), Number(m[1]), 1) > new Date() ? "" : "This card has expired.";
  },
  cvc: (v) => (/^\d{3,4}$/.test(String(v || "")) ? "" : "3 or 4 digits."),
};

export const validate = (values, rules) => {
  const errors = {};
  for (const [field, fns] of Object.entries(rules)) {
    for (const fn of [].concat(fns)) {
      const msg = fn(values[field], values);
      if (msg) {
        errors[field] = msg;
        break;
      }
    }
  }
  return errors;
};

export const cardMask = (k, v) => {
  if (k === "card") return v.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
  if (k === "expiry") return v.replace(/\D/g, "").slice(0, 4).replace(/^(\d{2})(\d)/, "$1/$2");
  if (k === "cvc") return v.replace(/\D/g, "").slice(0, 4);
  return v;
};
