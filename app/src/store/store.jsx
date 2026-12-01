import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { menu } from "../data/menu";
import { code, isoDate } from "../lib/utils";

/*
 * Bag, favourites, orders, stamp card and café settings, persisted to
 * localStorage. The barista queue reads the same data, also across tabs.
 */

const KEY = "corretto:v1";

const initial = () => ({
  location: "la",
  cart: [],
  favourites: [],
  orders: [],
  stamps: [], // { at, delta, reason }
  edits: {}, // itemId -> { soldOut, price }
  cafe: { busy: {}, paused: {} },
  messages: [],
  subscribers: [],
  ticket: { day: "", n: 100 },
  profile: {},
});

const load = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { ...initial(), ...s, cafe: { ...initial().cafe, ...(s.cafe || {}) } };
  } catch {
    return initial();
  }
};

const stamp = (status) => ({ status, at: Date.now() });

function reducer(s, a) {
  switch (a.type) {
    case "hydrate":
      return a.state;
    case "location":
      return { ...s, location: a.id };

    case "cart/add": {
      const found = s.cart.find((l) => l.key === a.line.key);
      return { ...s, cart: found ? s.cart.map((l) => (l.key === a.line.key ? { ...l, qty: Math.min(12, l.qty + a.line.qty) } : l)) : [...s.cart, a.line] };
    }
    case "cart/replace":
      return { ...s, cart: s.cart.some((l) => l.key === a.line.key && l.key !== a.oldKey) ? s.cart.filter((l) => l.key !== a.oldKey).map((l) => (l.key === a.line.key ? { ...l, qty: Math.min(12, l.qty + a.line.qty) } : l)) : s.cart.map((l) => (l.key === a.oldKey ? a.line : l)) };
    case "cart/qty":
      return { ...s, cart: s.cart.map((l) => (l.key === a.key ? { ...l, qty: a.qty } : l)).filter((l) => l.qty > 0) };
    case "cart/clear":
      return { ...s, cart: [] };

    case "fav/add":
      return { ...s, favourites: [a.fav, ...s.favourites.filter((f) => f.key !== a.fav.key)] };
    case "fav/remove":
      return { ...s, favourites: s.favourites.filter((f) => f.key !== a.key) };

    case "order/place": {
      const day = isoDate(new Date());
      const n = s.ticket.day === day ? s.ticket.n + 1 : 101;
      const order = { ...a.order, ticket: n };
      const stamps = [
        ...(a.order.rewardUsed ? [{ at: Date.now(), delta: -9, reason: `Free drink on #${n}` }] : []),
        ...(a.order.stampsEarned ? [{ at: Date.now(), delta: a.order.stampsEarned, reason: `Order #${n}` }] : []),
        ...s.stamps,
      ];
      return { ...s, cart: [], orders: [order, ...s.orders], stamps, ticket: { day, n }, profile: { ...s.profile, ...a.profile } };
    }
    case "order/import": {
      const day = isoDate(new Date());
      let n = s.ticket.day === day ? s.ticket.n : 100;
      const orders = a.orders.map((o) => ({ ...o, ticket: ++n }));
      return { ...s, orders: [...orders, ...s.orders], ticket: { day, n }, messages: [...s.messages, ...(a.messages || [])] };
    }
    case "order/status":
      return { ...s, orders: s.orders.map((o) => (o.id === a.id ? { ...o, status: a.status, auto: false, history: [...o.history, stamp(a.status)] } : o)) };
    case "order/tick": {
      let changed = false;
      const now = Date.now();
      const orders = s.orders.map((o) => {
        if (!o.auto || !["received", "brewing"].includes(o.status)) return o;
        // demo timing: ASAP orders brew after 15 s and are ready after ~75 s;
        // scheduled ones start a few minutes before their pickup time.
        const brewAt = o.asap ? o.placedAt + 15000 : o.pickupAt - 4 * 60000;
        const readyAt = o.asap ? o.placedAt + 75000 : o.pickupAt;
        const next = now >= readyAt ? "ready" : now >= brewAt ? "brewing" : "received";
        if (next === o.status) return o;
        changed = true;
        const h = [...o.history];
        if (next === "ready" && o.status === "received") h.push(stamp("brewing"));
        return { ...o, status: next, history: [...h, stamp(next)] };
      });
      return changed ? { ...s, orders } : s;
    }

    case "stamps/add":
      return { ...s, stamps: [{ at: Date.now(), delta: a.delta, reason: a.reason }, ...s.stamps] };
    case "edit":
      return { ...s, edits: { ...s.edits, [a.id]: { ...s.edits[a.id], ...a.patch } } };
    case "cafe":
      return { ...s, cafe: { ...s.cafe, [a.key]: { ...s.cafe[a.key], [a.loc]: a.value } } };
    case "message":
      return { ...s, messages: [a.message, ...s.messages] };
    case "message/done":
      return { ...s, messages: s.messages.map((m) => (m.id === a.id ? { ...m, done: !m.done } : m)) };
    case "subscribe":
      return s.subscribers.includes(a.email) ? s : { ...s, subscribers: [a.email, ...s.subscribers] };
    case "profile":
      return { ...s, profile: { ...s.profile, ...a.profile } };
    case "reset":
      return initial();
    default:
      return s;
  }
}

const Ctx = createContext(null);
const ToastCtx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const skip = useRef(false);
  useEffect(() => {
    if (skip.current) {
      skip.current = false;
      return;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full: keep working in memory */
    }
  }, [state]);
  useEffect(() => {
    const on = (e) => {
      if (e.key !== KEY) return;
      skip.current = true;
      dispatch({ type: "hydrate", state: load() });
    };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);
  useEffect(() => {
    dispatch({ type: "order/tick" });
    const id = setInterval(() => dispatch({ type: "order/tick" }), 3000);
    return () => clearInterval(id);
  }, []);

  const catalog = useMemo(() => menu.map((m) => ({ ...m, ...(state.edits[m.id] || {}) })), [state.edits]);
  const stamps = useMemo(() => state.stamps.reduce((s, x) => s + x.delta, 0), [state.stamps]);
  const value = useMemo(() => ({ state, dispatch, catalog, stamps }), [state, catalog, stamps]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
export const newRef = (p = "") => `${p}${code(6)}`;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, tone = "default") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[95] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`animate-fade-in rounded-full px-5 py-3 text-sm shadow-lift ${t.tone === "error" ? "bg-[#C2413A] text-white" : "bg-espresso text-crema"}`}>{t.message}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);
