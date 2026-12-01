import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, MapPin, RotateCcw, Printer, XCircle, Coffee, Sparkles, Leaf, Receipt } from "lucide-react";
import { Badge, Button, Empty } from "../components/ui";
import { openBag } from "../components/Common";
import { useStore, useToast } from "../store/store";
import { STAMPS_FOR_REWARD } from "../data/menu";
import { ORDER_FLOW, ORDER_LABEL, fmtDateTime, fmtTime, loc, money } from "../lib/utils";

function Cup({ status }) {
  const fill = { received: 20, brewing: 62, ready: 100, collected: 100 }[status] || 0;
  return (
    <div className="relative mx-auto h-40 w-36" aria-hidden="true">
      {(status === "brewing" || status === "ready") && [0, 1, 2].map((i) => <span key={i} className="absolute top-0 h-8 w-1.5 animate-steam rounded-full bg-espresso/25" style={{ left: `${36 + i * 14}%`, animationDelay: `${i * 0.5}s` }} />)}
      <svg viewBox="0 0 120 130" className="absolute bottom-0 h-32 w-full">
        <defs><clipPath id="cup"><path d="M14 30 h76 l-8 86 a10 10 0 0 1 -10 9 h-40 a10 10 0 0 1 -10 -9z" /></clipPath></defs>
        <path d="M90 48 h8 a14 14 0 0 1 0 28 h-10" stroke="#1F1611" strokeWidth="6" fill="none" />
        <rect x="0" y={30 + 95 * (1 - fill / 100)} width="120" height="130" fill="#B86F2E" clipPath="url(#cup)" style={{ transition: "y 1.2s cubic-bezier(.22,1,.36,1)" }} />
        <path d="M14 30 h76 l-8 86 a10 10 0 0 1 -10 9 h-40 a10 10 0 0 1 -10 -9z" stroke="#1F1611" strokeWidth="6" fill="none" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export default function Order() {
  const { id } = useParams();
  const { state, dispatch, stamps } = useStore();
  const toast = useToast();
  const [, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);
  const o = state.orders.find((x) => x.id === id);
  if (!o) return <div className="container-x py-20"><Empty icon={Receipt} title="Order not found" text="It may have been placed on another device." action={<Button to="/menu">Order something</Button>} /></div>;
  const l = loc(o.location);
  const idx = ORDER_FLOW.indexOf(o.status);
  const mins = Math.max(0, Math.round((o.pickupAt - Date.now()) / 60000));
  const live = ["received", "brewing"].includes(o.status);
  const again = () => {
    o.lines.forEach((x) => dispatch({ type: "cart/add", line: { key: x.key, id: x.id, config: x.config, qty: x.qty } }));
    toast("Added to your order");
    openBag();
  };

  return (
    <div className="container-x max-w-5xl py-10">
      <div className="grid gap-6 md:grid-cols-[1.1fr_1fr]">
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className={`rounded-[2.5rem] p-8 text-center ${o.status === "ready" ? "bg-leaf text-white" : o.status === "cancelled" ? "bg-oat" : "bg-espresso text-crema"}`}>
          <p className="text-sm uppercase tracking-[0.3em] opacity-70">Ticket</p>
          <p className="font-display text-8xl leading-none">#{o.ticket}</p>
          <p className="mt-2 font-display text-2xl">for {o.name}</p>
          <div className="mt-6"><Cup status={o.status} /></div>
          <p className="mt-4 font-display text-3xl" aria-live="polite">{o.status === "ready" ? "Ready on the pickup shelf!" : o.status === "collected" ? "Enjoy your coffee" : o.status === "cancelled" ? "Order cancelled" : o.status === "brewing" ? "Your barista is on it" : "Order received"}</p>
          {live && <p className="mt-1 opacity-75">{o.asap ? `Ready in about ${mins || 1} min` : `Pickup at ${fmtTime(o.pickupAt)}${mins > 0 ? ` · in ${mins} min` : ""}`}</p>}
          {o.status === "ready" && <Button variant="light" className="mt-6" onClick={() => { dispatch({ type: "order/status", id: o.id, status: "collected" }); toast("Enjoy! ☕"); }}><Check size={16} /> I've picked it up</Button>}
        </motion.section>

        <section className="space-y-4">
          {o.status !== "cancelled" && (
            <ol className="space-y-3 rounded-[2rem] bg-white p-6 shadow-card" aria-label="Order progress">
              {ORDER_FLOW.map((s, i) => {
                const at = o.history.find((h) => h.status === s)?.at;
                return (
                  <li key={s} className="flex items-center gap-3">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full ${i <= idx ? "bg-caramel text-white" : "bg-oat text-dust"}`}>{i < idx || s === "collected" && i === idx ? <Check size={15} /> : i + 1}</span>
                    <span className={`flex-1 font-semibold ${i <= idx ? "" : "text-dust"}`}>{ORDER_LABEL[s]}</span>
                    {at && <span className="text-sm text-dust">{fmtTime(at)}</span>}
                  </li>
                );
              })}
            </ol>
          )}
          <div className="rounded-[2rem] bg-oat p-6">
            <p className="flex items-center gap-2 font-semibold"><MapPin size={17} className="text-caramel" /> {l.name}</p>
            <p className="mt-1 text-sm text-dust">{l.address} · pickup shelf by the door</p>
            <a href={`https://maps.google.com/?q=${encodeURIComponent(l.address)}`} target="_blank" rel="noreferrer" className="link-u mt-2 inline-block text-sm">Directions</a>
          </div>
          {o.stampsEarned > 0 && o.status !== "cancelled" && (
            <div className="flex items-center gap-3 rounded-[2rem] bg-honey/50 p-5 text-sm">
              <Sparkles className="shrink-0 text-caramel" />
              <span>+{o.stampsEarned} stamp{o.stampsEarned > 1 ? "s" : ""}. {stamps >= STAMPS_FOR_REWARD ? "You've earned a free drink!" : `${STAMPS_FOR_REWARD - stamps} more to your free drink.`}</span>
            </div>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-[2rem] bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-2xl">Receipt</h2><span className="text-sm text-dust">{o.id} · {fmtDateTime(o.placedAt)}</span></div>
        <ul className="mt-4 divide-y divide-foam">
          {o.lines.map((x) => <li key={x.key} className="flex items-center gap-4 py-3"><img src={x.image} alt="" className="h-14 w-14 rounded-xl object-cover" /><span className="min-w-0 flex-1"><b>{x.qty} × {x.name}</b>{x.summary && <span className="block text-sm text-dust">{x.summary}</span>}</span><span>{money(x.total)}</span></li>)}
        </ul>
        {o.notes && <p className="mt-2 rounded-xl bg-oat px-3 py-2 text-sm">Note: {o.notes}</p>}
        <dl className="mt-4 space-y-1 border-t border-foam pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(o.totals.subtotal)}</dd></div>
          {o.totals.reward > 0 && <div className="flex justify-between text-caramel"><dt>Free drink</dt><dd>−{money(o.totals.reward)}</dd></div>}
          {o.totals.cup > 0 && <div className="flex justify-between text-leaf"><dt><Leaf size={13} className="mr-1 inline" />Own cup</dt><dd>−{money(o.totals.cup)}</dd></div>}
          {o.totals.tip > 0 && <div className="flex justify-between"><dt>Tip ({o.tipPercent}%)</dt><dd>{money(o.totals.tip)}</dd></div>}
          <div className="flex justify-between pt-2 text-base font-semibold"><dt>Total</dt><dd>{money(o.totals.total)} <Badge tone={o.paid ? "green" : "gold"}>{o.paid ? "Paid" : "Pay at counter"}</Badge></dd></div>
        </dl>
        <div className="no-print mt-6 flex flex-wrap gap-2">
          <Button size="sm" onClick={again}><RotateCcw size={15} /> Order again</Button>
          <Button size="sm" variant="outline" onClick={() => window.print()}><Printer size={15} /> Print</Button>
          {o.status === "received" && <Button size="sm" variant="ghost" onClick={() => { if (window.confirm("Cancel this order?")) { dispatch({ type: "order/status", id: o.id, status: "cancelled" }); dispatch({ type: "stamps/add", delta: -o.stampsEarned + (o.rewardUsed ? 9 : 0), reason: `Cancelled #${o.ticket}` }); toast("Order cancelled"); } }}><XCircle size={15} /> Cancel</Button>}
          <Button size="sm" variant="ghost" to="/menu"><Coffee size={15} /> Back to menu</Button>
        </div>
      </section>
    </div>
  );
}
