import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Coffee, Smartphone, Sparkles, MapPin, Heart, Leaf } from "lucide-react";
import { Button, Reveal, SectionTitle } from "../components/ui";
import { ItemCard, customize } from "../components/Common";
import { useStore } from "../store/store";
import { STAMPS_FOR_REWARD, locations } from "../data/menu";
import { describe, hoursOn, isOpen, money, prepMinutes } from "../lib/utils";

const ease = [0.22, 1, 0.36, 1];

export default function Home() {
  const { state, catalog, stamps } = useStore();
  const popular = catalog.filter((m) => m.popular);
  const beans = catalog.filter((m) => m.cat === "beans");
  const lastOrder = state.orders.find((o) => o.status !== "cancelled");
  const here = locations.find((l) => l.id === state.location);
  const wait = prepMinutes(state.orders, here.id, state.cafe.busy[here.id]);

  return (
    <>
      <section className="relative overflow-hidden bg-espresso text-crema">
        <img src="./images/hero.webp" alt="" className="absolute inset-0 h-full w-full animate-kenburns object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-espresso via-espresso/75 to-espresso/10" />
        <div className="container-x relative grid min-h-[78vh] items-center gap-10 py-20 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="inline-flex items-center gap-2 rounded-full bg-crema/10 px-4 py-2 text-sm ring-1 ring-crema/20">
              <span className={`h-2 w-2 rounded-full ${isOpen(here) ? "bg-[#8FD3A6]" : "bg-[#E58C7F]"}`} /> {here.city} is {isOpen(here) ? `open · about ${wait} min for pickup` : "closed now · order ahead for later"}
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.06, ease }} className="mt-6 font-display text-[clamp(3.2rem,8vw,7.5rem)] leading-[0.92]">
              Skip the line,<br /><span className="text-honey">not the ritual.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.14, ease }} className="mt-6 max-w-lg text-lg text-crema/75">
              Build your drink exactly how you like it, choose a pickup time, and walk straight to the shelf. Every tenth coffee is on us.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease }} className="mt-8 flex flex-wrap gap-3">
              <Button to="/menu" variant="accent" size="lg">Order ahead <ArrowRight size={18} /></Button>
              <Button to="/locations" variant="ghostLight" size="lg"><MapPin size={18} /> Find a café</Button>
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3, ease }} className="hidden lg:block">
            <div className="ml-auto max-w-sm rounded-[2rem] bg-crema p-6 text-espresso shadow-lift">
              <p className="text-xs font-bold uppercase tracking-widest text-dust">Your stamp card</p>
              <div className="mt-4 grid grid-cols-5 gap-2">
                {Array.from({ length: STAMPS_FOR_REWARD + 1 }).map((_, i) => <span key={i} className={`flex aspect-square items-center justify-center rounded-full border-2 ${i < Math.min(stamps, STAMPS_FOR_REWARD) ? "border-caramel bg-caramel text-white" : i === STAMPS_FOR_REWARD ? "border-dashed border-caramel text-caramel" : "border-foam"}`}>{i === STAMPS_FOR_REWARD ? <Sparkles size={16} /> : <Coffee size={15} />}</span>)}
              </div>
              <p className="mt-4 text-sm">{stamps >= STAMPS_FOR_REWARD ? "Your next drink is free!" : `${STAMPS_FOR_REWARD - stamps} more drinks until a free one.`}</p>
              {lastOrder && (
                <button type="button" onClick={() => customize(lastOrder.lines[0].id, null, lastOrder.lines[0].config)} className="mt-5 flex w-full items-center gap-3 rounded-2xl bg-oat p-3 text-left hover:bg-foam">
                  <img src={lastOrder.lines[0].image} alt="" className="h-12 w-12 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1 text-sm leading-tight"><span className="block text-dust">Your usual?</span><b className="truncate">{lastOrder.lines[0].name}</b></span>
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container-x grid gap-5 py-16 md:grid-cols-3">
        {[[Smartphone, "Order in seconds", "Size, milk, shots, syrups, sweetness, ice. Save it as a favourite and reorder with one tap."], [Clock, "Ready when you are", "ASAP or pick a time. Your ticket updates live from ‘received’ to ‘ready on the shelf’."], [Heart, "The 10th is free", `Every drink is a stamp. After ${STAMPS_FOR_REWARD}, the next one is on us, any size.`]].map(([I, t, d], i) => (
          <Reveal key={t} delay={i * 0.06}><div className="h-full rounded-[1.75rem] bg-white p-7 shadow-card"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-honey/60"><I size={22} /></span><p className="mt-5 font-display text-2xl">{t}</p><p className="mt-2 text-dust">{d}</p></div></Reveal>
        ))}
      </section>

      <section className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <SectionTitle eyebrow="Most ordered" title="The regulars' favourites" />
          <Button to="/menu" variant="outline">Full menu <ArrowRight size={16} /></Button>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">{popular.map((m) => <ItemCard key={m.id} item={m} />)}</div>
      </section>

      <section className="container-x py-20">
        <div className="grid overflow-hidden rounded-[2.5rem] bg-oat lg:grid-cols-2">
          <img src="./images/honey-latte.webp" alt="A barista pouring latte art" className="h-full max-h-[560px] w-full object-cover" loading="lazy" />
          <div className="flex flex-col justify-center p-8 sm:p-14">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-caramel">Signature</p>
            <h2 className="mt-3 font-display text-5xl leading-[1.02]">Corretto Honey Latte</h2>
            <p className="mt-4 text-lg text-dust">Wildflower honey, a pinch of sea salt and oat milk, poured over a double ristretto. The drink our regulars order twice.</p>
            <p className="mt-3 text-sm text-dust">{describe(catalog.find((m) => m.id === "honey-latte"), { size: "M", milk: "oat", extraShots: 0, sweet: "2", temp: "regular", toppings: [] })}</p>
            <div className="mt-8 flex items-center gap-4"><Button size="lg" onClick={() => customize("honey-latte")}>Make it mine · {money(5.6)}</Button></div>
          </div>
        </div>
      </section>

      <section className="bg-espresso py-20 text-crema">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <SectionTitle light eyebrow="Roasted every Monday" title="Take the beans home" intro="Whole bean or ground for your brewer. Pick up with your next order." />
            <Button to="/menu?cat=beans" variant="ghostLight">All beans <ArrowRight size={16} /></Button>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {beans.map((b) => (
              <button key={b.id} type="button" onClick={() => customize(b.id)} className="group overflow-hidden rounded-[1.75rem] bg-crema/5 text-left ring-1 ring-crema/10 transition hover:bg-crema/10">
                <img src={b.image} alt="" className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
                <div className="p-5"><p className="font-display text-2xl">{b.name}</p><p className="mt-1 text-sm text-crema/65">{b.short}</p><p className="mt-3 font-semibold text-honey">from {money(b.price)}</p></div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <SectionTitle eyebrow="Two cafés" title="Come for the coffee, stay for the light" />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {locations.map((l) => (
            <Link key={l.id} to="/locations" className="group relative overflow-hidden rounded-[2rem]">
              <img src={l.image} alt="" className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 to-transparent" />
              <div className="absolute bottom-0 p-6 text-crema">
                <p className="flex items-center gap-2 text-sm"><span className={`h-2 w-2 rounded-full ${isOpen(l) ? "bg-[#8FD3A6]" : "bg-[#E58C7F]"}`} /> {isOpen(l) ? `Open until ${hoursOn(l)[1]}:00` : "Closed now"}</p>
                <p className="font-display text-3xl">{l.name}</p>
                <p className="text-crema/75">{l.address}</p>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm text-dust"><Leaf size={15} className="text-leaf" /> Bring your own cup for 25¢ off every drink.</p>
      </section>
    </>
  );
}
