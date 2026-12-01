import { useState } from "react";
import { Link } from "react-router-dom";
import { Receipt, Heart, Trash2, RotateCcw, Coffee } from "lucide-react";
import { Badge, Button, Empty } from "../components/ui";
import { customize, openBag } from "../components/Common";
import { useStore, useToast } from "../store/store";
import { STAMPS_FOR_REWARD } from "../data/menu";
import { ORDER_LABEL, byId, describe, fmtDateTime, loc, money, unitPrice } from "../lib/utils";

export default function Account() {
  const { state, dispatch, catalog, stamps } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState("orders");
  const spent = state.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.totals.total, 0);
  const drinks = state.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.lines.reduce((a, l) => a + (l.drink ? l.qty : 0), 0), 0);
  const counts = {};
  state.orders.forEach((o) => o.lines.forEach((l) => (counts[l.name] = (counts[l.name] || 0) + l.qty)));
  const usual = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
  return (
    <div className="container-x py-10">
      <h1 className="font-display text-6xl">{state.profile.name ? `Hey ${state.profile.name.split(" ")[0]}` : "My orders"}</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Drinks ordered", drinks], ["Stamps", `${stamps}/${STAMPS_FOR_REWARD}`], ["Spent", money(spent)], ["Your usual", usual || "—"]].map(([l, v]) => <div key={l} className="rounded-2xl bg-white p-4 shadow-card"><p className="text-sm text-dust">{l}</p><p className="truncate font-display text-2xl">{v}</p></div>)}
      </div>
      <div className="mt-8 flex gap-2" role="tablist">
        {[["orders", Receipt, "Orders", state.orders.length], ["favs", Heart, "Favourites", state.favourites.length]].map(([k, I, l, n]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold ${tab === k ? "bg-espresso text-crema" : "bg-white shadow-card"}`}><I size={15} /> {l} <span className="opacity-60">{n}</span></button>)}
      </div>
      <div className="mt-8">
        {tab === "orders" && (state.orders.length ? (
          <ul className="space-y-3">
            {state.orders.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center gap-4 rounded-[1.5rem] bg-white p-4 shadow-card sm:p-5">
                <Link to={`/order/${o.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-oat font-display text-lg">#{o.ticket}</span>
                  <span className="min-w-0"><b className="block truncate">{o.lines.map((l) => `${l.qty}× ${l.name}`).join(", ")}</b><span className="text-sm text-dust">{fmtDateTime(o.placedAt)} · {loc(o.location).city}</span></span>
                </Link>
                <span className="font-semibold">{money(o.totals.total)}</span>
                <Badge tone={o.status === "cancelled" ? "red" : o.status === "ready" ? "green" : o.status === "collected" ? "neutral" : "gold"}>{ORDER_LABEL[o.status]}</Badge>
                <Button size="sm" variant="outline" onClick={() => { o.lines.forEach((x) => dispatch({ type: "cart/add", line: { key: x.key, id: x.id, config: x.config, qty: x.qty } })); toast("Added to your order"); openBag(); }}><RotateCcw size={14} /> Again</Button>
              </li>
            ))}
          </ul>
        ) : <Empty icon={Coffee} title="No orders yet" action={<Button to="/menu">Order your first coffee</Button>} />)}
        {tab === "favs" && (state.favourites.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {state.favourites.map((f) => {
              const item = byId(catalog, f.id);
              if (!item) return null;
              return (
                <div key={f.key} className="flex items-center gap-3 rounded-[1.5rem] bg-white p-4 shadow-card">
                  <img src={item.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1"><b className="block">{item.name}</b><p className="line-clamp-2 text-xs text-dust">{describe(item, f.config)}</p><p className="text-sm font-semibold">{money(unitPrice(item, f.config))}</p></div>
                  <div className="flex flex-col gap-1">
                    <Button size="sm" disabled={item.soldOut} onClick={() => customize(f.id, null, f.config)}>Order</Button>
                    <button type="button" onClick={() => dispatch({ type: "fav/remove", key: f.key })} className="flex h-8 items-center justify-center text-dust hover:text-[#C2413A]" aria-label={`Remove ${item.name} from favourites`}><Trash2 size={14} /></button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : <Empty icon={Heart} title="No favourites yet" text="Tick “Save to my favourites” when you customise a drink." action={<Button to="/menu">Open the menu</Button>} />)}
      </div>
    </div>
  );
}
