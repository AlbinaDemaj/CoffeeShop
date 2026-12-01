import { useState } from "react";
import { ChevronDown, Send, CheckCircle2 } from "lucide-react";
import { Button, Field } from "../components/ui";
import { useStore, useToast, newRef } from "../store/store";
import { faqs, locations } from "../data/menu";
import { validate, validators } from "../lib/utils";

const topics = ["My order", "Catering & events", "Wholesale beans", "Jobs", "Something else"];

export default function Contact() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(0);
  const [f, setF] = useState({ name: state.profile.name || "", email: state.profile.email || "", topic: topics[0], cafe: locations[0].id, message: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  return (
    <div className="container-x py-10">
      <h1 className="font-display text-6xl">Help & contact</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <div className="divide-y divide-foam border-y border-foam">
            {faqs.map((q, n) => (
              <div key={q.q}>
                <button type="button" aria-expanded={open === n} onClick={() => setOpen(open === n ? -1 : n)} className="flex w-full items-center justify-between gap-4 py-5 text-left font-display text-xl">{q.q}<ChevronDown className={`shrink-0 transition ${open === n ? "rotate-180" : ""}`} /></button>
                {open === n && <p className="pb-5 text-dust">{q.a}</p>}
              </div>
            ))}
          </div>
          <img src="./images/people-friends.webp" alt="Two friends chatting over coffee" className="mt-8 aspect-[16/9] w-full rounded-[2rem] object-cover" loading="lazy" />
        </section>
        <section className="h-fit rounded-[2rem] bg-white p-6 shadow-card sm:p-8">
          {sent ? (
            <div className="py-10 text-center"><CheckCircle2 size={48} className="mx-auto text-leaf" /><p className="mt-4 font-display text-3xl">Thanks!</p><p className="text-dust">We'll get back to you today.</p><Button variant="outline" className="mt-6" onClick={() => setSent(false)}>Send another</Button></div>
          ) : (
            <form noValidate className="space-y-4" onSubmit={(e) => {
              e.preventDefault();
              const errs = validate(f, { name: validators.name, email: validators.email, message: (v) => (v.trim().length >= 10 ? "" : "Tell us a little more (10+ characters).") });
              setErrors(errs);
              if (Object.keys(errs).length) return;
              dispatch({ type: "message", message: { id: newRef("M-"), ...f, at: Date.now() } });
              setSent(true);
              setF({ ...f, message: "" });
              toast("Message sent");
            }}>
              <h2 className="font-display text-3xl">Write to us</h2>
              <Field label="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} />
              <Field label="Email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={errors.email} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field as="select" label="Topic" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>{topics.map((t) => <option key={t}>{t}</option>)}</Field>
                <Field as="select" label="Café" value={f.cafe} onChange={(e) => setF({ ...f, cafe: e.target.value })}>{locations.map((l) => <option key={l.id} value={l.id}>{l.city}</option>)}</Field>
              </div>
              <Field as="textarea" label="Message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} error={errors.message} />
              <Button type="submit" className="w-full"><Send size={16} /> Send</Button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
