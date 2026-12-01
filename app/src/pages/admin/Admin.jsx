import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { LayoutGrid, BarChart3, Coffee, Receipt, Mail, Database, LogOut, Lock, ExternalLink, Menu, X, Flame, PauseCircle, Leaf, StickyNote, ArrowRight, Check, Timer } from "lucide-react";
import { Badge, Button, Empty, Field } from "../../components/ui";
import { Logo } from "../../components/Common";
import { useStore, useToast, newRef } from "../../store/store";
import { categories, locations, menu } from "../../data/menu";
import { ORDER_LABEL, byId, defaultConfig, describe, fmtDateTime, fmtTime, isoDate, lineKey, loc, money, round2, unitPrice } from "../../lib/utils";

const PIN = "4826";
const SESSION = "corretto:admin";

function Login({ onIn }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="flex min-h-screen items-center justify-center bg-espresso p-5">
      <form onSubmit={(e) => { e.preventDefault(); if (pin === PIN) { sessionStorage.setItem(SESSION, "1"); onIn(); } else setError("Wrong PIN."); }} className="w-full max-w-sm rounded-[2rem] bg-crema p-8 shadow-lift">
        <Logo />
        <h1 className="mt-6 font-display text-4xl">Barista station</h1>
        <p className="mt-1 text-dust">Live queue, menu and today's numbers.</p>
        <Field className="mt-6" label="PIN" type="password" inputMode="numeric" autoFocus value={pin} onChange={(e) => { setPin(e.target.value); setError(""); }} error={error} />
        <Button type="submit" className="mt-5 w-full"><Lock size={16} /> Sign in</Button>
        <p className="mt-4 rounded-2xl bg-honey/50 px-4 py-3 text-sm">Demo PIN: <b className="tracking-widest">{PIN}</b></p>
        <Link to="/" className="mt-4 block text-center text-sm text-dust">← Back to the website</Link>
      </form>
    </div>
  );
}

function useCafe() {
  const [cafe, setCafe] = useState(() => sessionStorage.getItem("corretto:station") || "la");
  const picker = (
    <div className="flex gap-2">
      {locations.map((l) => <button key={l.id} type="button" aria-pressed={cafe === l.id} onClick={() => { setCafe(l.id); sessionStorage.setItem("corretto:station", l.id); }} className={`rounded-full px-4 py-2 text-sm font-semibold ${cafe === l.id ? "bg-espresso text-crema" : "bg-white shadow-card"}`}>{l.city}</button>)}
    </div>
  );
  return [cafe, picker];
}

const since = (t) => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? "just now" : `${m} min ago`;
};

/* ---------- live queue ---------- */

function Queue() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [cafe, picker] = useCafe();
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 20000);
    return () => clearInterval(t);
  }, []);
  const orders = state.orders.filter((o) => o.location === cafe);
  const cols = [
    ["received", "New", "bg-honey/40", "brewing", "Start"],
    ["brewing", "Brewing", "bg-[#F3DCC6]", "ready", "Ready"],
    ["ready", "On the shelf", "bg-leaf/15", "collected", "Collected"],
  ];
  const busy = Boolean(state.cafe.busy[cafe]);
  const paused = Boolean(state.cafe.paused[cafe]);
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {picker}
        <div className="ml-auto flex flex-wrap gap-2">
          <button type="button" aria-pressed={busy} onClick={() => { dispatch({ type: "cafe", key: "busy", loc: cafe, value: !busy }); toast(busy ? "Normal wait times" : "Busy mode: +10 min on new orders"); }} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${busy ? "bg-caramel text-white" : "bg-white shadow-card"}`}><Flame size={15} /> Busy mode</button>
          <button type="button" aria-pressed={paused} onClick={() => { dispatch({ type: "cafe", key: "paused", loc: cafe, value: !paused }); toast(paused ? "Online orders back on" : "Online orders paused"); }} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${paused ? "bg-[#C2413A] text-white" : "bg-white shadow-card"}`}><PauseCircle size={15} /> {paused ? "Orders paused" : "Pause online orders"}</button>
        </div>
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        {cols.map(([status, title, bg, next, action]) => {
          const list = orders.filter((o) => o.status === status).sort((a, b) => a.pickupAt - b.pickupAt);
          return (
            <section key={status} className={`min-h-[300px] rounded-[1.75rem] p-4 ${bg}`}>
              <h3 className="flex items-center justify-between px-2 py-1 font-display text-2xl">{title}<span className="rounded-full bg-white px-3 font-sans text-sm">{list.length}</span></h3>
              <div className="mt-3 space-y-3">
                {list.length === 0 && <p className="px-2 py-10 text-center text-sm text-dust">Nothing here</p>}
                {list.map((o) => {
                  const late = status !== "ready" && Date.now() > o.pickupAt;
                  return (
                    <article key={o.id} className={`rounded-2xl bg-white p-4 shadow-card ${late ? "ring-2 ring-[#C2413A]" : ""}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div><p className="font-display text-3xl leading-none">#{o.ticket}</p><p className="mt-1 font-semibold">{o.name}</p></div>
                        <div className="text-right text-xs"><Badge tone={o.asap ? "gold" : "blue"}>{o.asap ? "ASAP" : `for ${fmtTime(o.pickupAt)}`}</Badge><p className="mt-1 text-dust">{since(o.placedAt)}</p>{late && <p className="font-semibold text-[#C2413A]">Running late</p>}</div>
                      </div>
                      <ul className="mt-3 space-y-1.5 border-t border-foam pt-3 text-sm">
                        {o.lines.map((l) => <li key={l.key}><b>{l.qty}× {l.name}</b>{l.summary && <span className="block text-xs text-dust">{l.summary}</span>}</li>)}
                      </ul>
                      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                        {o.reusable && <span className="flex items-center gap-1 rounded-full bg-leaf/15 px-2 py-0.5 text-leaf"><Leaf size={11} /> Own cup</span>}
                        {o.notes && <span className="flex items-center gap-1 rounded-full bg-honey/60 px-2 py-0.5"><StickyNote size={11} /> {o.notes}</span>}
                        <span className={`rounded-full px-2 py-0.5 ${o.paid ? "bg-oat" : "bg-[#C2413A]/10 text-[#C2413A]"}`}>{o.paid ? "Paid" : `Collect ${money(o.totals.total)}`}</span>
                      </div>
                      <button type="button" onClick={() => { dispatch({ type: "order/status", id: o.id, status: next }); toast(`#${o.ticket}: ${ORDER_LABEL[next]}`); }} className="mt-3 flex w-full items-center justify-center gap-1 rounded-full bg-espresso py-2.5 text-sm font-semibold text-crema hover:bg-caramel">{action} <ArrowRight size={14} /></button>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- today ---------- */

function Today() {
  const { state, catalog } = useStore();
  const [cafe, picker] = useCafe();
  const today = isoDate(new Date());
  const orders = state.orders.filter((o) => o.location === cafe && isoDate(new Date(o.placedAt)) === today && o.status !== "cancelled");
  const revenue = round2(orders.reduce((s, o) => s + o.totals.total, 0));
  const tips = round2(orders.reduce((s, o) => s + o.totals.tip, 0));
  const drinks = orders.reduce((s, o) => s + o.lines.reduce((a, l) => a + (l.drink ? l.qty : 0), 0), 0);
  const prep = orders.map((o) => { const r = o.history.find((h) => h.status === "ready")?.at; return r ? (r - o.placedAt) / 60000 : null; }).filter((x) => x != null);
  const avgPrep = prep.length ? Math.round(prep.reduce((s, x) => s + x, 0) / prep.length) : 0;
  const hours = Array.from({ length: 15 }, (_, i) => i + 6);
  const byHour = hours.map((h) => orders.filter((o) => new Date(o.placedAt).getHours() === h).length);
  const peak = Math.max(1, ...byHour);
  const counts = {};
  orders.forEach((o) => o.lines.forEach((l) => (counts[l.id] = (counts[l.id] || 0) + l.qty)));
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const milks = {};
  orders.forEach((o) => o.lines.forEach((l) => l.config?.milk && l.config.milk !== "none" && (milks[l.config.milk] = (milks[l.config.milk] || 0) + l.qty)));
  const milkTotal = Object.values(milks).reduce((s, x) => s + x, 0);
  return (
    <div className="space-y-6">
      {picker}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        {[["Orders", orders.length], ["Drinks", drinks], ["Revenue", money(revenue)], ["Tips", money(tips)], ["Avg. order → ready", avgPrep ? `${avgPrep} min` : "—"]].map(([l, v]) => <div key={l} className="rounded-[1.25rem] bg-white p-4 shadow-card"><p className="text-sm text-dust">{l}</p><p className="font-display text-3xl">{v}</p></div>)}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-[1.5rem] bg-white p-5 shadow-card">
          <h3 className="font-display text-xl">Orders by hour</h3>
          <div className="mt-6 flex h-44 items-end gap-1.5" role="img" aria-label="Orders per hour today">
            {byHour.map((v, i) => <div key={hours[i]} className="flex h-full flex-1 flex-col items-center justify-end"><span className="text-[10px] text-dust">{v || ""}</span><div className={`w-full rounded-t-md ${hours[i] === new Date().getHours() ? "bg-caramel" : "bg-foam"}`} style={{ height: `${Math.max(2, (v / peak) * 100)}%` }} /><span className="mt-1 text-[10px] text-dust">{hours[i]}</span></div>)}
          </div>
        </section>
        <section className="rounded-[1.5rem] bg-white p-5 shadow-card">
          <h3 className="font-display text-xl">Top items</h3>
          {top.length ? <ol className="mt-3 space-y-2">{top.map(([id, n]) => { const m = byId(catalog, id); return <li key={id} className="flex items-center gap-3 text-sm"><img src={m?.image} alt="" className="h-9 w-9 rounded-lg object-cover" /><span className="flex-1">{m?.name}</span><b>{n}</b></li>; })}</ol> : <p className="mt-3 text-sm text-dust">No orders yet today.</p>}
          {milkTotal > 0 && (
            <>
              <h4 className="mt-5 text-xs font-bold uppercase tracking-widest text-dust">Milk used</h4>
              <div className="mt-2 flex h-3 overflow-hidden rounded-full">{Object.entries(milks).map(([k, v], i) => <span key={k} title={`${k}: ${v}`} style={{ width: `${(v / milkTotal) * 100}%`, background: ["#B86F2E", "#E2D6C6", "#4E7A4F", "#F1C98B", "#3A2A20", "#7D6F64"][i % 6] }} />)}</div>
              <p className="mt-2 text-xs text-dust">{Object.entries(milks).map(([k, v]) => `${k} ${Math.round((v / milkTotal) * 100)}%`).join(" · ")}</p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

/* ---------- menu availability ---------- */

function MenuAdmin() {
  const { dispatch, catalog } = useStore();
  const toast = useToast();
  return (
    <div className="space-y-6">
      {categories.map((c) => (
        <section key={c.id} className="rounded-[1.5rem] bg-white p-5 shadow-card">
          <h3 className="font-display text-xl">{c.label}</h3>
          <ul className="mt-3 divide-y divide-foam">
            {catalog.filter((m) => m.cat === c.id).map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 py-3">
                <img src={m.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                <span className="min-w-0 flex-1 font-semibold">{m.name}</span>
                <label className="flex items-center gap-1 text-sm">$<input type="number" min="0.5" step="0.1" value={m.price} onChange={(e) => dispatch({ type: "edit", id: m.id, patch: { price: Math.max(0.5, Number(e.target.value)) } })} aria-label={`${m.name} price`} className="h-9 w-20 rounded-full border border-espresso/15 px-3" /></label>
                <button type="button" onClick={() => { dispatch({ type: "edit", id: m.id, patch: { soldOut: !m.soldOut } }); toast(m.soldOut ? `${m.name} is back` : `${m.name} marked sold out`); }} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${m.soldOut ? "bg-[#C2413A]/10 text-[#C2413A]" : "bg-leaf/15 text-leaf"}`}>{m.soldOut ? "Sold out" : "Available"}</button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/* ---------- order history ---------- */

function History() {
  const { state } = useStore();
  const [cafe, picker] = useCafe();
  const list = state.orders.filter((o) => o.location === cafe).sort((a, b) => b.placedAt - a.placedAt);
  return (
    <div className="space-y-5">
      {picker}
      {!list.length ? <Empty icon={Receipt} title="No orders yet" /> : (
        <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr className="border-b border-foam text-left text-dust"><th className="p-4">Ticket</th><th className="p-4">Placed</th><th className="p-4">Customer</th><th className="p-4">Items</th><th className="p-4">Total</th><th className="p-4">Status</th></tr></thead>
            <tbody>{list.map((o) => <tr key={o.id} className="border-b border-foam last:border-0"><td className="p-4 font-display text-lg">#{o.ticket}</td><td className="p-4">{fmtDateTime(o.placedAt)}</td><td className="p-4">{o.name}<span className="block text-xs text-dust">{o.phone}</span></td><td className="p-4">{o.lines.map((l) => `${l.qty}× ${l.name}`).join(", ")}</td><td className="p-4">{money(o.totals.total)}</td><td className="p-4"><Badge tone={o.status === "cancelled" ? "red" : o.status === "collected" ? "green" : "gold"}>{ORDER_LABEL[o.status]}</Badge></td></tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Inbox() {
  const { state, dispatch } = useStore();
  if (!state.messages.length) return <Empty icon={Mail} title="Inbox zero" />;
  return (
    <ul className="space-y-3">
      {state.messages.map((m) => (
        <li key={m.id} className={`rounded-[1.5rem] bg-white p-5 shadow-card ${m.done ? "opacity-60" : ""}`}>
          <div className="flex flex-wrap items-center justify-between gap-2"><p><b>{m.name}</b> <a href={`mailto:${m.email}`} className="text-sm text-dust">{m.email}</a></p><span className="text-sm text-dust">{fmtDateTime(m.at)}</span></div>
          <div className="mt-1 flex gap-2"><Badge tone="gold">{m.topic}</Badge>{m.cafe && <Badge>{loc(m.cafe).city}</Badge>}</div>
          <p className="mt-2">{m.message}</p>
          <button type="button" onClick={() => dispatch({ type: "message/done", id: m.id })} className="mt-3 text-sm font-semibold text-caramel">{m.done ? "Reopen" : "Mark as handled"}</button>
        </li>
      ))}
    </ul>
  );
}

/* ---------- sample data ---------- */

const names = ["Maya", "Leo", "Priya", "Sam", "Jordan", "Ava", "Diego", "Noor", "Eli", "Zoe", "Kai", "Lena", "Omar", "Ivy"];
function buildSample() {
  const now = Date.now();
  const drinks = menu.filter((m) => m.drink);
  const orders = [];
  for (let i = 0; i < 26; i++) {
    const cafe = i % 3 === 2 ? "bk" : "la";
    const n = 1 + (i % 3 === 0 ? 1 : 0);
    const lines = Array.from({ length: n }, (_, k) => {
      const m = drinks[(i * 3 + k * 5) % drinks.length];
      const config = defaultConfig(m);
      if (config.milk && i % 4 === 1) config.milk = "oat";
      if (config.size && i % 5 === 0) config.size = "L";
      if (config.syrups && i % 6 === 2) config.syrups = ["vanilla"];
      const unit = unitPrice(m, config);
      return { key: lineKey(m.id, config), id: m.id, name: m.name, image: m.image, config, summary: describe(m, config), unit, qty: 1, total: unit, drink: true };
    });
    const subtotal = round2(lines.reduce((s, l) => s + l.total, 0));
    const tip = round2(subtotal * [0, 0.1, 0.15, 0.2][i % 4]);
    const age = i < 5 ? i * 3 : 30 + i * 17; // minutes ago; the first five are still live
    const placedAt = now - age * 60000;
    const status = i < 2 ? "received" : i < 4 ? "brewing" : i < 5 ? "ready" : i === 9 ? "cancelled" : "collected";
    const readyAt = placedAt + (5 + (i % 4)) * 60000;
    const history = [{ status: "received", at: placedAt }, ...(["brewing", "ready", "collected"].includes(status) ? [{ status: "brewing", at: placedAt + 60000 }] : []), ...(["ready", "collected"].includes(status) ? [{ status: "ready", at: readyAt }] : []), ...(status === "collected" ? [{ status: "collected", at: readyAt + 120000 }] : []), ...(status === "cancelled" ? [{ status: "cancelled", at: placedAt + 30000 }] : [])];
    orders.push({ id: newRef("CR-"), location: cafe, asap: i % 4 !== 3, pickupAt: placedAt + 8 * 60000, lines, totals: { subtotal, reward: 0, cup: i % 7 === 0 ? 0.25 * n : 0, tip, total: round2(subtotal + tip - (i % 7 === 0 ? 0.25 * n : 0)) }, tipPercent: [0, 10, 15, 20][i % 4], payment: i % 3 ? "Card •••• 4242" : "Pay at the counter", paid: Boolean(i % 3), name: names[i % names.length], phone: "+1 555 010 0" + String(10 + i), email: "", notes: i === 1 ? "Extra hot please" : "", reusable: i % 7 === 0, rewardUsed: false, stampsEarned: 0, status, auto: false, placedAt, history });
  }
  const messages = [{ id: newRef("M-"), name: "Rita Gomez", email: "rita@example.com", topic: "Catering & events", cafe: "la", message: "Could you do coffee for 40 people at our office on Friday morning?", at: now - 3 * 3600000 }];
  return { orders: orders.reverse(), messages };
}

function Settings() {
  const { dispatch } = useStore();
  const toast = useToast();
  return (
    <div className="max-w-2xl rounded-[1.5rem] bg-white p-6 shadow-card">
      <h3 className="flex items-center gap-2 font-display text-2xl"><Database size={20} /> Demo data</h3>
      <p className="mt-2 text-dust">Adds today's orders across both cafés, five of them still in the queue, plus a catering enquiry.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button onClick={() => { const s = buildSample(); dispatch({ type: "order/import", ...s }); toast(`Added ${s.orders.length} orders`); }}>Load sample data</Button>
        <Button variant="outline" onClick={() => { if (window.confirm("Delete all orders, favourites, stamps and settings on this device?")) { dispatch({ type: "reset" }); toast("Everything reset"); } }}>Reset everything</Button>
      </div>
    </div>
  );
}

/* ---------- shell ---------- */

const nav = [
  { to: "", label: "Live queue", icon: LayoutGrid, el: Queue },
  { to: "today", label: "Today", icon: BarChart3, el: Today },
  { to: "menu", label: "Menu & sold out", icon: Coffee, el: MenuAdmin },
  { to: "orders", label: "Order history", icon: Receipt, el: History },
  { to: "inbox", label: "Inbox", icon: Mail, el: Inbox },
  { to: "settings", label: "Settings", icon: Database, el: Settings },
];

export default function Admin() {
  const { state } = useStore();
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(SESSION) === "1");
  const [menuOpen, setMenuOpen] = useState(false);
  const live = useMemo(() => state.orders.filter((o) => ["received", "brewing"].includes(o.status)).length, [state.orders]);
  if (!authed) return <Login onIn={() => setAuthed(true)} />;
  const badge = { "": live, inbox: state.messages.filter((m) => !m.done).length };
  return (
    <div className="min-h-screen bg-oat lg:grid lg:grid-cols-[240px_1fr]">
      <aside className={`fixed inset-y-0 left-0 z-40 w-[240px] flex-col bg-espresso p-5 text-crema lg:static lg:flex ${menuOpen ? "flex" : "hidden"}`}>
        <Logo light />
        <nav className="mt-8 flex-1 space-y-1">
          {nav.map((n) => (
            <NavLink key={n.to} to={`/admin${n.to ? `/${n.to}` : ""}`} end onClick={() => setMenuOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${isActive ? "bg-crema text-espresso" : "text-crema/75 hover:bg-crema/10"}`}>
              <n.icon size={17} /> {n.label}
              {badge[n.to] > 0 && <span className="ml-auto rounded-full bg-honey px-2 text-xs text-espresso">{badge[n.to]}</span>}
            </NavLink>
          ))}
        </nav>
        <p className="flex items-center gap-2 px-3 py-2 text-xs text-crema/50"><Timer size={13} /> Updates live across tabs</p>
        <Link to="/" className="flex items-center gap-2 px-3 py-2 text-sm text-crema/70 hover:text-crema"><ExternalLink size={15} /> View website</Link>
        <button type="button" onClick={() => { sessionStorage.removeItem(SESSION); setAuthed(false); }} className="flex items-center gap-2 px-3 py-2 text-left text-sm text-crema/70 hover:text-crema"><LogOut size={15} /> Sign out</button>
      </aside>
      {menuOpen && <div className="fixed inset-0 z-30 bg-espresso/40 lg:hidden" onClick={() => setMenuOpen(false)} />}
      <div className="min-w-0 p-5 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <button type="button" className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-card lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu">{menuOpen ? <X /> : <Menu />}</button>
          <h1 className="font-display text-3xl sm:text-4xl"><Routes>{nav.map((n) => <Route key={n.to} path={n.to || "/"} element={n.label} />)}<Route path="*" element="Barista station" /></Routes></h1>
          {live > 0 && <span className="ml-auto flex items-center gap-1 rounded-full bg-caramel px-3 py-1 text-sm font-semibold text-white"><Check size={14} /> {live} in progress</span>}
        </div>
        <Routes>
          {nav.map((n) => <Route key={n.to} path={n.to || "/"} element={<n.el />} />)}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  );
}
