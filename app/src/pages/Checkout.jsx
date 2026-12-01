import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Coffee, Clock, MapPin, Sparkles, Leaf, CreditCard, Store, AlertTriangle } from "lucide-react";
import { Button, Empty, Field } from "../components/ui";
import { bagLines } from "../components/Common";
import { useStore, useToast, newRef } from "../store/store";
import { REUSABLE_DISCOUNT, STAMPS_FOR_REWARD, locations, tipOptions } from "../data/menu";
import { cardMask, fmtDate, fmtTime, isOpen, isoDate, loc, money, pickupSlots, prepMinutes, round2, validate, validators } from "../lib/utils";

export default function Checkout() {
  const { state, dispatch, catalog, stamps } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const lines = bagLines(state.cart, catalog);
  const here = loc(state.location);
  const paused = Boolean(state.cafe.paused[here.id]);
  const open = isOpen(here) && !paused;
  const drinkUnits = lines.reduce((s, l) => s + (l.item.drink ? l.qty : 0), 0);
  const wait = prepMinutes(state.orders, here.id, state.cafe.busy[here.id], drinkUnits);
  const slots = useMemo(() => pickupSlots(here, new Date(), wait), [here, wait]);
  const [when, setWhen] = useState(open ? "asap" : "");
  const [f, setF] = useState({ name: state.profile.name || "", phone: state.profile.phone || "", email: state.profile.email || "", notes: "", card: "", expiry: "", cvc: "" });
  const [pay, setPay] = useState("card");
  const [tip, setTip] = useState(10);
  const [reusable, setReusable] = useState(false);
  const [useReward, setUseReward] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  if (!lines.length) return <div className="container-x py-20"><Empty icon={Coffee} title="Your order is empty" action={<Button to="/menu">See the menu</Button>} /></div>;

  const subtotal = round2(lines.reduce((s, l) => s + l.total, 0));
  const canReward = stamps >= STAMPS_FOR_REWARD && drinkUnits > 0;
  const rewardValue = canReward && useReward ? Math.max(...lines.filter((l) => l.item.drink).map((l) => l.unit)) : 0;
  const cupValue = reusable ? round2(drinkUnits * REUSABLE_DISCOUNT) : 0;
  const after = round2(Math.max(0, subtotal - rewardValue - cupValue));
  const tipValue = round2((after * tip) / 100);
  const total = round2(after + tipValue);
  const choice = when || (open ? "asap" : String(slots[0] || ""));
  const up = (k) => (e) => setF({ ...f, [k]: cardMask(k, e.target.value) });
  const soldOut = lines.filter((l) => l.item.soldOut);

  const submit = (e) => {
    e.preventDefault();
    if (paused) return toast("This café has paused online orders. Choose the other one.", "error");
    if (soldOut.length) return toast(`${soldOut[0].item.name} just sold out. Please remove it.`, "error");
    if (!choice) return toast("No pickup times available", "error");
    const rules = { name: validators.name, phone: validators.phone };
    if (f.email) rules.email = validators.email;
    if (pay === "card" && total > 0) Object.assign(rules, { card: validators.card, expiry: validators.expiry, cvc: validators.cvc });
    const errs = validate(f, rules);
    setErrors(errs);
    if (Object.keys(errs).length) return toast("Please check the highlighted fields", "error");
    setBusy(true);
    setTimeout(() => {
      const now = Date.now();
      const asap = choice === "asap";
      const order = {
        id: newRef("CR-"),
        location: here.id,
        asap,
        pickupAt: asap ? now + wait * 60000 : Number(choice),
        lines: lines.map((l) => ({ key: l.key, id: l.id, name: l.item.name, image: l.item.image, config: l.config, summary: l.summary, unit: l.unit, qty: l.qty, total: l.total, drink: l.item.drink })),
        totals: { subtotal, reward: rewardValue, cup: cupValue, tip: tipValue, total },
        tipPercent: tip,
        payment: pay === "card" && total > 0 ? `Card •••• ${f.card.replace(/\s/g, "").slice(-4)}` : total > 0 ? "Pay at the counter" : "Free",
        paid: pay === "card" || total === 0,
        name: f.name.trim(),
        phone: f.phone.trim(),
        email: f.email.trim().toLowerCase(),
        notes: f.notes.trim(),
        reusable,
        rewardUsed: rewardValue > 0,
        stampsEarned: Math.max(0, drinkUnits - (rewardValue > 0 ? 1 : 0)),
        status: "received",
        auto: true,
        placedAt: now,
        history: [{ status: "received", at: now }],
      };
      dispatch({ type: "order/place", order, profile: { name: order.name, phone: order.phone, email: order.email } });
      navigate(`/order/${order.id}`);
    }, 700);
  };

  return (
    <div className="container-x py-10">
      <h1 className="font-display text-5xl">Checkout</h1>
      <form noValidate onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="min-w-0 space-y-6">
          <section className="rounded-[2rem] bg-white p-6 shadow-card sm:p-8">
            <h2 className="flex items-center gap-2 font-display text-2xl"><MapPin size={20} className="text-caramel" /> Pickup</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {locations.map((l) => (
                <label key={l.id} className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 ${here.id === l.id ? "border-espresso bg-crema" : "border-foam"}`}>
                  <input type="radio" name="loc" checked={here.id === l.id} onChange={() => { dispatch({ type: "location", id: l.id }); setWhen(""); }} className="mt-1 accent-[#B86F2E]" />
                  <span><b className="block">{l.name}</b><span className="text-sm text-dust">{l.address}</span><span className={`mt-1 block text-xs font-semibold ${state.cafe.paused[l.id] ? "text-[#C2413A]" : isOpen(l) ? "text-leaf" : "text-dust"}`}>{state.cafe.paused[l.id] ? "Online orders paused" : isOpen(l) ? "Open now" : "Closed now"}</span></span>
                </label>
              ))}
            </div>
            {paused ? (
              <p className="mt-5 flex gap-2 rounded-2xl bg-[#C2413A]/10 p-4 text-sm text-[#C2413A]"><AlertTriangle size={17} className="shrink-0" /> {here.name} has paused online orders for a moment. Please pick the other café.</p>
            ) : (
              <div className="mt-5">
                <p className="mb-2 text-sm font-semibold">When?</p>
                <div className="flex flex-wrap gap-2">
                  {open && <button type="button" aria-pressed={choice === "asap"} onClick={() => setWhen("asap")} className={`rounded-full px-4 py-2.5 text-sm font-semibold ${choice === "asap" ? "bg-espresso text-crema" : "bg-oat"}`}><Clock size={14} className="mr-1 inline" /> ASAP · ~{wait} min</button>}
                  <select value={choice === "asap" ? "" : choice} onChange={(e) => setWhen(e.target.value)} aria-label="Pickup time" className={`h-11 rounded-full border px-4 text-sm ${choice !== "asap" ? "border-espresso bg-espresso text-crema" : "border-espresso/15 bg-white"}`}>
                    {open && <option value="">Schedule for later…</option>}
                    {slots.map((t) => <option key={t} value={t}>{isoDate(new Date(t)) === isoDate(new Date()) ? "Today" : fmtDate(t, { weekday: "short" })} · {fmtTime(t)}</option>)}
                  </select>
                </div>
                {!open && <p className="mt-2 text-sm text-dust">{here.name} is closed right now, so choose a time when it's open.</p>}
              </div>
            )}
          </section>

          <section className="grid gap-4 rounded-[2rem] bg-white p-6 shadow-card sm:grid-cols-2 sm:p-8">
            <h2 className="font-display text-2xl sm:col-span-2">Your details</h2>
            <Field label="Name for the cup" autoComplete="given-name" value={f.name} onChange={up("name")} error={errors.name} />
            <Field label="Phone" type="tel" autoComplete="tel" value={f.phone} onChange={up("phone")} error={errors.phone} hint="We text you when it's ready" />
            <Field className="sm:col-span-2" label="Email for the receipt (optional)" type="email" value={f.email} onChange={up("email")} error={errors.email} />
            <Field className="sm:col-span-2" label="Note for the barista (optional)" value={f.notes} onChange={up("notes")} placeholder="e.g. extra napkins, separate bag" />
            <label className="flex items-center gap-3 rounded-2xl bg-leaf/10 p-4 text-sm sm:col-span-2"><input type="checkbox" checked={reusable} onChange={(e) => setReusable(e.target.checked)} className="h-4 w-4 accent-[#4E7A4F]" /><Leaf size={16} className="text-leaf" /> I'll bring my own cup ({money(REUSABLE_DISCOUNT)} off each drink)</label>
          </section>

          <section className="rounded-[2rem] bg-white p-6 shadow-card sm:p-8">
            <h2 className="flex items-center gap-2 font-display text-2xl"><Lock size={18} /> Payment</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[["card", CreditCard, "Pay now", "Card, skip the till"], ["counter", Store, "Pay at the counter", "Card or cash on pickup"]].map(([k, I, l, d]) => (
                <label key={k} className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 ${pay === k ? "border-espresso bg-crema" : "border-foam"}`}><input type="radio" name="pay" checked={pay === k} onChange={() => setPay(k)} className="accent-[#B86F2E]" /><I size={18} className="text-caramel" /><span><b className="block">{l}</b><span className="text-sm text-dust">{d}</span></span></label>
              ))}
            </div>
            {pay === "card" && total > 0 && (
              <div className="mt-5 grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
                <Field label="Card number" inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={f.card} onChange={up("card")} error={errors.card} />
                <Field label="Expiry" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" value={f.expiry} onChange={up("expiry")} error={errors.expiry} />
                <Field label="CVC" inputMode="numeric" autoComplete="cc-csc" placeholder="123" value={f.cvc} onChange={up("cvc")} error={errors.cvc} />
              </div>
            )}
            <p className="mt-3 text-xs text-dust">Demo checkout: no real payment is taken.</p>
          </section>
        </div>

        <aside className="h-fit lg:sticky lg:top-24">
          <div className="rounded-[2rem] bg-espresso p-6 text-crema">
            <h2 className="font-display text-2xl">Your order</h2>
            <ul className="mt-4 space-y-3">
              {lines.map((l) => <li key={l.key} className="flex gap-3"><img src={l.item.image} alt="" className="h-12 w-12 rounded-xl object-cover" /><span className="min-w-0 flex-1 text-sm leading-tight"><b>{l.qty} × {l.item.name}</b>{l.summary && <span className="block text-crema/60">{l.summary}</span>}</span><span className="text-sm tabular-nums">{money(l.total)}</span></li>)}
            </ul>
            {canReward && (
              <label className="mt-5 flex items-center gap-3 rounded-2xl bg-honey p-3 text-sm text-espresso"><input type="checkbox" checked={useReward} onChange={(e) => setUseReward(e.target.checked)} className="h-4 w-4 accent-[#1F1611]" /><Sparkles size={16} /> Use my free drink ({stamps} stamps)</label>
            )}
            <div className="mt-5">
              <p className="mb-2 text-sm text-crema/70">Tip your barista</p>
              <div className="grid grid-cols-4 gap-2">{tipOptions.map((t) => <button key={t} type="button" aria-pressed={tip === t} onClick={() => setTip(t)} className={`rounded-xl py-2 text-sm font-semibold ${tip === t ? "bg-crema text-espresso" : "bg-crema/10"}`}>{t ? `${t}%` : "None"}</button>)}</div>
            </div>
            <dl className="mt-5 space-y-1.5 border-t border-crema/10 pt-5 text-sm">
              <div className="flex justify-between"><dt className="text-crema/70">Subtotal</dt><dd>{money(subtotal)}</dd></div>
              {rewardValue > 0 && <div className="flex justify-between text-honey"><dt>Free drink</dt><dd>−{money(rewardValue)}</dd></div>}
              {cupValue > 0 && <div className="flex justify-between text-[#9BD3A0]"><dt>Own cup</dt><dd>−{money(cupValue)}</dd></div>}
              {tipValue > 0 && <div className="flex justify-between"><dt className="text-crema/70">Tip</dt><dd>{money(tipValue)}</dd></div>}
              <div className="flex items-baseline justify-between border-t border-crema/10 pt-3"><dt>Total</dt><dd className="font-display text-4xl">{money(total)}</dd></div>
            </dl>
            <p className="mt-2 text-right text-xs text-crema/55">+{Math.max(0, drinkUnits - (rewardValue ? 1 : 0))} stamp{drinkUnits - (rewardValue ? 1 : 0) === 1 ? "" : "s"} with this order</p>
            <Button type="submit" variant="accent" size="lg" className="mt-5 w-full" disabled={busy || paused}>{busy ? "Sending to the bar…" : pay === "card" && total > 0 ? `Pay ${money(total)}` : "Place order"}</Button>
          </div>
        </aside>
      </form>
    </div>
  );
}
