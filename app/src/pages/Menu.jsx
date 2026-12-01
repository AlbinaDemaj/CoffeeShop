import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Heart, Clock, Search } from "lucide-react";
import { ItemCard, LocationSelect, customize } from "../components/Common";
import { useStore } from "../store/store";
import { categories } from "../data/menu";
import { byId, describe, isOpen, loc, money, prepMinutes, unitPrice } from "../lib/utils";

export default function Menu() {
  const { state, catalog } = useStore();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const cat = params.get("cat");
  const refs = useRef({});
  const here = loc(state.location);
  const paused = state.cafe.paused[here.id];
  const wait = prepMinutes(state.orders, here.id, state.cafe.busy[here.id]);
  useEffect(() => {
    if (cat && refs.current[cat]) setTimeout(() => refs.current[cat].scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  }, [cat]);
  const match = (m) => !q || `${m.name} ${m.short}`.toLowerCase().includes(q.toLowerCase());
  const favs = state.favourites.map((f) => ({ ...f, item: byId(catalog, f.id) })).filter((f) => f.item && !f.item.soldOut);

  return (
    <div>
      <div className="border-b border-foam bg-oat/60">
        <div className="container-x flex flex-wrap items-end justify-between gap-4 py-10">
          <div>
            <h1 className="font-display text-6xl">Menu</h1>
            <p className="mt-2 flex items-center gap-2 text-dust"><Clock size={15} /> {paused ? "Online orders are paused at this café right now." : isOpen(here) ? `Ready in about ${wait} minutes at ${here.name}` : `${here.name} is closed. Order now for a later pickup.`}</p>
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <LocationSelect />
            <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-espresso/15 bg-white px-3 sm:w-56 sm:flex-none"><Search size={15} className="text-dust" /><input value={q} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} placeholder="Search the menu" aria-label="Search the menu" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>
          </div>
        </div>
      </div>
      <nav className="sticky top-[72px] z-30 border-b border-foam bg-crema/95 backdrop-blur" aria-label="Menu sections">
        <div className="container-x flex gap-2 overflow-x-auto py-3 no-scrollbar">
          {favs.length > 0 && <button type="button" onClick={() => refs.current.favs?.scrollIntoView({ behavior: "smooth", block: "start" })} className="flex shrink-0 items-center gap-1 rounded-full bg-honey/60 px-4 py-2 text-sm font-semibold"><Heart size={14} /> Favourites</button>}
          {categories.map((c) => <button key={c.id} type="button" onClick={() => setParams({ cat: c.id }, { replace: true })} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${cat === c.id ? "bg-espresso text-crema" : "bg-white shadow-card"}`}>{c.label}</button>)}
        </div>
      </nav>
      <div className="container-x space-y-16 py-12">
        {favs.length > 0 && !q && (
          <section ref={(el) => (refs.current.favs = el)} className="scroll-mt-40">
            <h2 className="flex items-center gap-2 font-display text-3xl"><Heart className="text-caramel" /> Your favourites</h2>
            <div className="mt-5 flex gap-3 overflow-x-auto pb-2 no-scrollbar">
              {favs.map((f) => (
                <button key={f.key} type="button" onClick={() => customize(f.id, null, f.config)} className="flex w-72 shrink-0 items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-card hover:shadow-lift">
                  <img src={f.item.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1 leading-tight"><b className="block">{f.item.name}</b><span className="line-clamp-2 text-xs text-dust">{describe(f.item, f.config)}</span></span>
                  <span className="text-sm font-semibold">{money(unitPrice(f.item, f.config))}</span>
                </button>
              ))}
            </div>
          </section>
        )}
        {categories.map((c) => {
          const list = catalog.filter((m) => m.cat === c.id && match(m));
          if (!list.length) return null;
          return (
            <section key={c.id} ref={(el) => (refs.current[c.id] = el)} className="scroll-mt-40">
              <h2 className="font-display text-4xl">{c.label}</h2>
              <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">{list.map((m) => <ItemCard key={m.id} item={m} />)}</div>
            </section>
          );
        })}
        {!catalog.some(match) && <p className="py-20 text-center text-dust">Nothing on the menu matches “{q}”.</p>}
      </div>
    </div>
  );
}
