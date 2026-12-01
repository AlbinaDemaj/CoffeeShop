import { Coffee, Sparkles, Gift, Leaf, Mail, Cake } from "lucide-react";
import { Button, Empty } from "../components/ui";
import { useStore } from "../store/store";
import { REUSABLE_DISCOUNT, STAMPS_FOR_REWARD } from "../data/menu";
import { fmtDate } from "../lib/utils";

export default function Rewards() {
  const { state, stamps } = useStore();
  const filled = Math.min(stamps, STAMPS_FOR_REWARD);
  const ready = stamps >= STAMPS_FOR_REWARD;
  const free = Math.floor(stamps / STAMPS_FOR_REWARD);
  return (
    <div className="container-x py-10">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-caramel">Corretto rewards</p>
          <h1 className="mt-2 font-display text-6xl leading-[0.95]">Every 10th coffee is on us.</h1>
          <p className="mt-4 max-w-lg text-lg text-dust">No app to download, no points maths. Every drink you order here adds a stamp. After {STAMPS_FOR_REWARD}, tick “use my free drink” at checkout.</p>
          <Button to="/menu" size="lg" className="mt-8"><Coffee size={18} /> Order a drink</Button>
        </div>
        <div className="rounded-[2.5rem] bg-espresso p-8 text-crema shadow-lift">
          <div className="flex items-center justify-between"><p className="font-display text-2xl tracking-[0.12em]">CORRETTO</p><p className="text-sm text-crema/60">{stamps} stamp{stamps === 1 ? "" : "s"}</p></div>
          <div className="mt-8 grid grid-cols-5 gap-3">
            {Array.from({ length: STAMPS_FOR_REWARD + 1 }).map((_, i) => {
              const on = ready ? i < STAMPS_FOR_REWARD : i < filled;
              const last = i === STAMPS_FOR_REWARD;
              return <span key={i} className={`flex aspect-square items-center justify-center rounded-full border-2 transition ${last ? (ready ? "animate-pulse2 border-honey bg-honey text-espresso" : "border-dashed border-honey/60 text-honey") : on ? "border-caramel bg-caramel" : "border-crema/20"}`}>{last ? <Gift size={20} /> : on ? <Coffee size={18} /> : <span className="text-xs text-crema/30">{i + 1}</span>}</span>;
            })}
          </div>
          <p className="mt-6 text-center font-display text-2xl">{ready ? `${free} free drink${free > 1 ? "s" : ""} ready!` : `${STAMPS_FOR_REWARD - filled} to go`}</p>
        </div>
      </div>

      <section className="mt-16 grid gap-5 md:grid-cols-4">
        {[[Coffee, "1 drink = 1 stamp", "Any size, any customisation."], [Gift, `${STAMPS_FOR_REWARD} stamps = free drink`, "We take the most expensive drink in your order off."], [Leaf, "Own cup bonus", `${REUSABLE_DISCOUNT * 100}¢ off every drink when you bring a cup.`], [Mail, "Join the newsletter", "One bonus stamp to say hello."]].map(([I, t, d]) => <div key={t} className="rounded-[1.75rem] bg-white p-6 shadow-card"><I className="text-caramel" /><p className="mt-4 font-display text-xl">{t}</p><p className="mt-1 text-sm text-dust">{d}</p></div>)}
      </section>

      <section className="mt-16">
        <h2 className="font-display text-4xl">Stamp history</h2>
        {state.stamps.length ? (
          <ul className="mt-6 divide-y divide-foam rounded-[1.75rem] bg-white px-6 shadow-card">
            {state.stamps.map((s, i) => <li key={i} className="flex items-center justify-between py-4"><span><b className="block">{s.reason}</b><span className="text-sm text-dust">{fmtDate(s.at, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span></span><span className={`font-display text-2xl ${s.delta < 0 ? "text-[#C2413A]" : "text-leaf"}`}>{s.delta > 0 ? "+" : ""}{s.delta}</span></li>)}
          </ul>
        ) : <div className="mt-6"><Empty icon={Cake} title="No stamps yet" text="Your first order starts the card." /></div>}
      </section>
    </div>
  );
}
