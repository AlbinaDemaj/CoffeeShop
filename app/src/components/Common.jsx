import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, Menu as MenuIcon, X, Trash2, MapPin, Heart, Pencil, ArrowRight, Coffee, Clock, Receipt } from "lucide-react";
import { Button, Drawer, Empty, Modal, QtyStepper } from "./ui";
import { useStore, useToast } from "../store/store";
import { DAYS, STAMPS_FOR_REWARD, brand, categories, locations } from "../data/menu";
import { byId, defaultConfig, describe, groupsFor, hoursOn, isOpen, lineKey, loc, money, round2, unitPrice, validators } from "../lib/utils";

export function Logo({ light }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Corretto home">
      <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0" aria-hidden="true"><rect width="64" height="64" rx="18" fill={light ? "#F7F1EA" : "#1F1611"} /><ellipse cx="32" cy="34" rx="13" ry="17" fill="#B86F2E" transform="rotate(-30 32 34)" /><path d="M26 22c6 6 6 18 12 24" stroke={light ? "#F7F1EA" : "#1F1611"} strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
      <span className={`font-display text-xl tracking-[0.1em] sm:text-2xl sm:tracking-[0.12em] ${light ? "text-crema" : "text-espresso"}`}>CORRETTO</span>
    </Link>
  );
}

export const openBag = () => window.dispatchEvent(new Event("corretto:bag"));
/** Opens the drink customiser: `line` edits a bag line, `preset` starts from a saved configuration. */
export const customize = (id, line, preset) => window.dispatchEvent(new CustomEvent("corretto:customize", { detail: { id, line, preset } }));

/* ---------- menu card ---------- */

export function ItemCard({ item }) {
  const out = item.soldOut;
  return (
    <article className="group flex flex-col">
      <button type="button" disabled={out} onClick={() => customize(item.id)} className="relative block overflow-hidden rounded-[1.75rem] bg-oat text-left disabled:cursor-not-allowed" aria-label={`Customise ${item.name}`}>
        <img src={item.image} alt="" loading="lazy" className={`aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-105 ${out ? "opacity-50 grayscale" : ""}`} />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">{item.tags.map((t) => <span key={t} className="rounded-full bg-crema/95 px-3 py-1 text-xs font-semibold">{t}</span>)}{item.popular && <span className="rounded-full bg-espresso px-3 py-1 text-xs font-semibold text-crema">Popular</span>}</div>
        {out ? <span className="absolute inset-x-3 bottom-3 rounded-full bg-espresso/85 py-2 text-center text-sm text-crema">Sold out today</span> : <span className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-caramel text-white shadow-lift transition group-hover:scale-110">+</span>}
      </button>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-xl leading-tight">{item.name}</p>
          <p className="mt-1 line-clamp-2 text-sm text-dust">{item.short}</p>
        </div>
        <p className="shrink-0 font-semibold">{money(item.price)}</p>
      </div>
    </article>
  );
}

/* ---------- customiser ---------- */

function Chip({ on, disabled, onClick, children }) {
  return <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className={`rounded-full border px-4 py-2 text-sm transition disabled:opacity-35 ${on ? "border-espresso bg-espresso text-crema" : "border-espresso/15 bg-white hover:border-espresso/40"}`}>{children}</button>;
}

export function Customizer() {
  const { state, dispatch, catalog } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(null); // { item, line }
  const [config, setConfig] = useState({});
  const [qty, setQty] = useState(1);
  const [fav, setFav] = useState(false);
  useEffect(() => {
    const on = (e) => {
      const item = byId(catalog, e.detail.id);
      if (!item || item.soldOut) return;
      setOpen({ item, line: e.detail.line });
      setConfig(e.detail.line ? e.detail.line.config : e.detail.preset ? { ...defaultConfig(item), ...e.detail.preset } : defaultConfig(item));
      setQty(e.detail.line ? e.detail.line.qty : 1);
      setFav(false);
    };
    window.addEventListener("corretto:customize", on);
    return () => window.removeEventListener("corretto:customize", on);
  }, [catalog]);
  const item = open?.item;
  const close = () => setOpen(null);
  if (!item) return <Modal open={false} onClose={close} label="Customise" />;
  const groups = groupsFor(item);
  const unit = unitPrice(item, config);
  const save = () => {
    const key = lineKey(item.id, config);
    const line = { key, id: item.id, config, qty };
    if (open.line) dispatch({ type: "cart/replace", oldKey: open.line.key, line });
    else dispatch({ type: "cart/add", line });
    if (fav) dispatch({ type: "fav/add", fav: { key, id: item.id, config, at: Date.now() } });
    toast(open.line ? "Bag updated" : `${qty} × ${item.name} added`);
    close();
    if (!open.line) openBag();
  };
  return (
    <Modal open label={`Customise ${item.name}`} onClose={close} wide>
      <div className="grid md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative">
          <img src={item.image} alt="" className="h-56 w-full object-cover md:h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 to-transparent md:hidden" />
        </div>
        <div className="flex max-h-[80vh] flex-col">
          <div className="flex-1 overflow-y-auto p-6 sm:p-8">
            <h2 className="pr-10 font-display text-4xl leading-tight">{item.name}</h2>
            <p className="mt-2 text-dust">{item.short}</p>
            {item.cal != null && <p className="mt-1 text-xs text-dust">~{item.cal} kcal (medium, whole milk)</p>}
            <div className="mt-6 space-y-6">
              {groups.map((g) => (
                <fieldset key={g.key}>
                  <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-dust">{g.label}{g.type === "many" && ` · up to ${g.max}`}</legend>
                  {g.type === "one" && <div className="flex flex-wrap gap-2">{g.choices.map(([id, l, p]) => <Chip key={id} on={config[g.key] === id} onClick={() => setConfig({ ...config, [g.key]: id })}>{l}{p > 0 && <span className="ml-1 opacity-60">+{money(p)}</span>}</Chip>)}</div>}
                  {g.type === "many" && <div className="flex flex-wrap gap-2">{g.choices.map(([id, l, p]) => { const on = (config[g.key] || []).includes(id); return <Chip key={id} on={on} disabled={!on && (config[g.key] || []).length >= g.max} onClick={() => setConfig({ ...config, [g.key]: on ? config[g.key].filter((x) => x !== id) : [...(config[g.key] || []), id] })}>{l}{p > 0 && <span className="ml-1 opacity-60">+{money(p)}</span>}</Chip>; })}</div>}
                  {g.type === "count" && <div className="flex items-center gap-3"><QtyStepper size="sm" min={0} max={g.max} value={config[g.key] || 0} onChange={(v) => setConfig({ ...config, [g.key]: v })} /><span className="text-sm text-dust">+{money(g.price)} each</span></div>}
                </fieldset>
              ))}
            </div>
            {item.drink && <label className="mt-6 flex items-center gap-2 text-sm"><input type="checkbox" checked={fav} onChange={(e) => setFav(e.target.checked)} className="h-4 w-4 accent-[#B86F2E]" /><Heart size={15} className="text-caramel" /> Save to my favourites</label>}
          </div>
          <div className="flex items-center gap-3 border-t border-foam bg-white p-5">
            <QtyStepper value={qty} onChange={setQty} max={12} />
            <Button className="flex-1" size="lg" onClick={save}>{open.line ? "Update" : "Add"} · {money(unit * qty)}</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* ---------- bag ---------- */

export function bagLines(cart, catalog) {
  return cart.map((l) => {
    const item = byId(catalog, l.id);
    if (!item) return null;
    const unit = unitPrice(item, l.config);
    return { ...l, item, unit, total: round2(unit * l.qty), summary: describe(item, l.config) };
  }).filter(Boolean);
}

export function CartDrawer({ open, onClose }) {
  const { state, dispatch, catalog, stamps } = useStore();
  const navigate = useNavigate();
  const lines = bagLines(state.cart, catalog);
  const subtotal = round2(lines.reduce((s, l) => s + l.total, 0));
  const l0 = loc(state.location);
  const go = (to) => { onClose(); navigate(to); };
  return (
    <Drawer open={open} onClose={onClose} label="Your order">
      <div className="flex items-center justify-between border-b border-foam px-6 py-5">
        <div><h2 className="font-display text-3xl">Your order</h2><p className="flex items-center gap-1 text-sm text-dust"><MapPin size={13} /> Pickup at {l0.name}</p></div>
        <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-espresso/5" aria-label="Close"><X /></button>
      </div>
      {lines.length === 0 ? (
        <div className="flex flex-1 items-center p-6"><Empty icon={Coffee} title="Nothing brewing yet" text="Pick a drink and make it exactly how you like it." action={<Button onClick={() => go("/menu")}>See the menu</Button>} /></div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-foam overflow-y-auto px-6">
            {lines.map((l) => (
              <li key={l.key} className="flex gap-4 py-5">
                <img src={l.item.image} alt="" className="h-20 w-20 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2"><p className="font-display text-lg leading-tight">{l.item.name}</p><p className="tabular-nums">{money(l.total)}</p></div>
                  {l.summary && <p className="text-sm text-dust">{l.summary}</p>}
                  <div className="mt-2 flex items-center gap-3">
                    <QtyStepper size="sm" min={0} max={12} value={l.qty} onChange={(qty) => dispatch({ type: "cart/qty", key: l.key, qty })} />
                    {l.item.opts.length > 0 && <button type="button" onClick={() => customize(l.id, l)} className="flex items-center gap-1 text-sm text-dust hover:text-caramel"><Pencil size={13} /> Edit</button>}
                    <button type="button" onClick={() => dispatch({ type: "cart/qty", key: l.key, qty: 0 })} className="ml-auto text-dust hover:text-[#C2413A]" aria-label={`Remove ${l.item.name}`}><Trash2 size={15} /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-foam bg-white px-6 py-5">
            {stamps >= STAMPS_FOR_REWARD && <p className="mb-3 rounded-xl bg-honey/50 px-3 py-2 text-sm">You have a free drink! Use it at checkout.</p>}
            <div className="flex items-baseline justify-between"><span className="text-dust">Subtotal</span><span className="font-display text-3xl">{money(subtotal)}</span></div>
            <Button className="mt-4 w-full" size="lg" onClick={() => go("/checkout")}>Checkout <ArrowRight size={18} /></Button>
          </div>
        </>
      )}
    </Drawer>
  );
}

/* ---------- location ---------- */

export function LocationSelect({ className = "" }) {
  const { state, dispatch } = useStore();
  return (
    <label className={`flex h-10 items-center gap-1.5 rounded-full border border-espresso/15 bg-white pl-3 text-sm ${className}`}>
      <MapPin size={14} className="shrink-0 text-caramel" />
      <span className="sr-only">Pickup café</span>
      <select value={state.location} onChange={(e) => dispatch({ type: "location", id: e.target.value })} className="h-full min-w-0 rounded-full bg-transparent pr-2 outline-none">
        {locations.map((l) => <option key={l.id} value={l.id}>{l.city}{isOpen(l) ? "" : " · closed"}</option>)}
      </select>
    </label>
  );
}

/* ---------- chrome ---------- */

const links = [
  { to: "/menu", label: "Menu" },
  { to: "/rewards", label: "Rewards" },
  { to: "/locations", label: "Locations" },
  { to: "/menu?cat=beans", label: "Beans" },
  { to: "/contact", label: "Help" },
];

export function Navbar({ onCart }) {
  const { state } = useStore();
  const { pathname, search } = useLocation();
  const [open, setOpen] = useState(false);
  const count = state.cart.reduce((s, l) => s + l.qty, 0);
  const active = state.orders.filter((o) => ["received", "brewing", "ready"].includes(o.status));
  useEffect(() => setOpen(false), [pathname]);
  return (
    <header className="sticky top-0 z-50 border-b border-foam/80 bg-crema/90 backdrop-blur-xl">
      {active.length > 0 && (
        <Link to={`/order/${active[0].id}`} className={`block py-2 text-center text-sm font-semibold ${active[0].status === "ready" ? "animate-pulse2 bg-leaf text-white" : "bg-caramel text-white"}`}>
          #{active[0].ticket}: {active[0].status === "ready" ? "Ready on the pickup shelf!" : active[0].status === "brewing" ? "Your barista is making it now" : "Order received"} · track →
        </Link>
      )}
      <div className="container-x flex h-[72px] items-center gap-4">
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 lg:flex">{links.map((l) => { const active = l.to === pathname + search || (l.to === pathname && !search.includes("cat=beans")); return <Link key={l.to} to={l.to} aria-current={active ? "page" : undefined} className={`rounded-full px-4 py-2 text-[15px] transition ${active ? "bg-espresso text-crema" : "hover:bg-espresso/5"}`}>{l.label}</Link>; })}</nav>
        <div className="ml-auto flex items-center gap-1.5">
          <LocationSelect className="hidden md:flex" />
          <Link to="/account" className="hidden h-11 w-11 items-center justify-center rounded-full hover:bg-espresso/5 sm:flex" aria-label="My orders"><Receipt size={20} /></Link>
          <button type="button" onClick={onCart} className="relative flex h-11 items-center gap-2 rounded-full bg-espresso px-4 text-sm font-semibold text-crema transition hover:bg-caramel" aria-label={`Order bag, ${count} items`}>
            <ShoppingBag size={18} /> <span className="hidden sm:inline">Order</span><span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-honey px-1 text-[11px] text-espresso">{count}</span>
          </button>
          <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full lg:hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Menu">{open ? <X /> : <MenuIcon />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden border-t border-foam lg:hidden">
            <div className="container-x flex flex-col py-3">
              <LocationSelect className="mb-2 md:hidden" />
              {[...links, { to: "/account", label: "My orders & favourites" }].map((l) => <Link key={l.to} to={l.to} className="border-b border-foam/70 py-4 font-display text-2xl">{l.label}</Link>)}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Footer() {
  const { dispatch } = useStore();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const today = new Date().getDay();
  return (
    <footer className="mt-24 bg-espresso text-crema">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-crema/70">Specialty coffee roasted every Monday in Brooklyn. Order ahead, skip the line, and take your time.</p>
          <form onSubmit={(e) => { e.preventDefault(); if (validators.email(email)) return toast("Enter a valid email", "error"); dispatch({ type: "subscribe", email: email.trim().toLowerCase() }); dispatch({ type: "stamps/add", delta: 1, reason: "Joined the newsletter" }); setEmail(""); toast("Welcome! A bonus stamp is on your card."); }} className="mt-6 flex max-w-sm rounded-full border border-crema/20 p-1 focus-within:border-honey" noValidate>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email for a bonus stamp" aria-label="Email address" className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-crema/40" />
            <button type="submit" className="rounded-full bg-honey px-5 py-2.5 text-sm font-semibold text-espresso">Join</button>
          </form>
        </div>
        {locations.map((l) => (
          <div key={l.id}>
            <h3 className="text-xs font-bold uppercase tracking-[0.25em] text-honey">{l.city}</h3>
            <p className="mt-4 text-sm text-crema/75">{l.address}</p>
            <p className="mt-1 text-sm"><a href={`tel:${l.phone.replace(/\s/g, "")}`} className="hover:text-honey">{l.phone}</a></p>
            <p className="mt-3 flex items-center gap-2 text-sm text-crema/75"><Clock size={14} /> Today {hoursOn(l) ? `${hoursOn(l)[0]}:00 – ${hoursOn(l)[1]}:00` : "closed"} <span className={`h-2 w-2 rounded-full ${isOpen(l) ? "bg-[#8FD3A6]" : "bg-[#C2413A]"}`} /></p>
            <p className="text-xs text-crema/45">{DAYS[today]}</p>
          </div>
        ))}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.25em] text-honey">Explore</h3>
          <ul className="mt-4 space-y-2 text-sm text-crema/75">
            {[...categories.slice(0, 4).map((c) => [`/menu?cat=${c.id}`, c.label]), ["/rewards", "Stamp card"], ["/admin", "Barista login"]].map(([to, l]) => <li key={to}><Link to={to} className="hover:text-crema">{l}</Link></li>)}
          </ul>
        </div>
      </div>
      <div className="container-x flex flex-col gap-2 border-t border-crema/10 py-6 text-xs text-crema/45 sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} Corretto. A portfolio project by Albina Demaj. {brand.instagram}</p>
        <p>Demo café: orders and payments are simulated · Stock photography</p>
      </div>
    </footer>
  );
}
