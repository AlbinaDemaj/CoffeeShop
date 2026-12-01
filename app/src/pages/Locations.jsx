import { MapPin, Phone, Clock, Users, Coffee } from "lucide-react";
import { Button } from "../components/ui";
import { useStore } from "../store/store";
import { DAYS, locations } from "../data/menu";
import { isOpen, prepMinutes } from "../lib/utils";

export default function Locations() {
  const { state, dispatch } = useStore();
  const today = new Date().getDay();
  return (
    <div className="container-x py-10">
      <h1 className="font-display text-6xl">Our cafés</h1>
      <p className="mt-2 text-lg text-dust">Two neighbourhood coffee bars, one roastery. Order ahead from either.</p>
      <div className="mt-10 space-y-10">
        {locations.map((l, n) => {
          const open = isOpen(l);
          const paused = state.cafe.paused[l.id];
          return (
            <article key={l.id} className={`grid overflow-hidden rounded-[2.5rem] bg-white shadow-card lg:grid-cols-2 ${n % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
              <img src={l.image} alt={`Inside ${l.name}`} className="h-full max-h-[480px] w-full object-cover" loading="lazy" />
              <div className="p-8 sm:p-10">
                <p className="flex items-center gap-2 text-sm font-semibold"><span className={`h-2.5 w-2.5 rounded-full ${open ? "bg-leaf" : "bg-[#C2413A]"}`} /> {open ? `Open now · ~${prepMinutes(state.orders, l.id, state.cafe.busy[l.id])} min pickup` : "Closed now"}{paused ? " · online orders paused" : ""}</p>
                <h2 className="mt-2 font-display text-4xl">{l.name}</h2>
                <p className="mt-3 flex gap-2 text-dust"><MapPin size={18} className="shrink-0 text-caramel" /> {l.address}</p>
                <p className="mt-1 flex gap-2 text-dust"><Phone size={18} className="shrink-0 text-caramel" /> <a href={`tel:${l.phone.replace(/\s/g, "")}`} className="hover:text-espresso">{l.phone}</a></p>
                <p className="mt-1 flex gap-2 text-dust"><Users size={18} className="shrink-0 text-caramel" /> {l.seats} seats · Wi-Fi · dogs welcome</p>
                <h3 className="mt-6 flex items-center gap-2 font-semibold"><Clock size={16} /> Opening hours</h3>
                <ul className="mt-2 grid grid-cols-1 gap-x-6 text-sm sm:grid-cols-2">
                  {[1, 2, 3, 4, 5, 6, 0].map((d) => <li key={d} className={`flex justify-between border-b border-foam py-1.5 ${d === today ? "font-semibold text-caramel" : ""}`}><span>{DAYS[d]}</span><span>{l.hours[d] ? `${l.hours[d][0]}:00 – ${l.hours[d][1]}:00` : "Closed"}</span></li>)}
                </ul>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button to="/menu" onClick={() => dispatch({ type: "location", id: l.id })}><Coffee size={16} /> Order from here</Button>
                  <Button variant="outline" href={`https://maps.google.com/?q=${encodeURIComponent(l.address)}`} target="_blank" rel="noreferrer">Directions</Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
