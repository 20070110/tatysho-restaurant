import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { api } from "../lib/api";
import { SiteLayout } from "../components/SiteLayout";
import { GoldDivider, VyshyvankaMandala } from "../components/Ornaments";

const eventOptions = ["Весілля", "День народження", "Хрестини", "Корпоратив", "Ювілей", "Дитяче свято", "Інше"];

const Field = ({ label, children, testid }) => (
  <label className="block" data-testid={testid}>
    <span className="text-[11px] uppercase tracking-[0.25em] text-brand-ink2/70">{label}</span>
    <div className="mt-2 border-b border-gold-faint focus-within:border-brand-gold transition-colors">{children}</div>
  </label>
);

const baseInput = "w-full bg-transparent py-3 outline-none text-brand-ink font-sans text-base placeholder:text-brand-ink2/40";

export default function Booking() {
  const search = new URLSearchParams(useLocation().search);
  const initialType = search.get("type") === "banquet" ? "banquet" : "table";
  const [type, setType] = useState(initialType);
  const [form, setForm] = useState({ name: "", phone: "", date: "", time: "", guests: 2, event_type: "Весілля", comment: "" });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/bookings", { ...form, type, guests: Number(form.guests) || 0 });
      setSubmitted(true);
    } catch (err) {
      setError("Не вдалося надіслати заявку. Спробуйте ще раз або зателефонуйте нам.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <section className="relative py-24 overflow-hidden border-b border-gold-faint" data-testid="booking-hero">
        <VyshyvankaMandala className="absolute -right-32 -top-20 w-[480px] h-[480px] text-brand-gold/[0.06] animate-spin-slow" />
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <div className="text-[11px] uppercase tracking-[0.4em] text-brand-gold mb-6">Онлайн-бронювання</div>
          <h1 className="font-serif text-5xl md:text-7xl text-brand-ink leading-[1.02]">
            Залиште заявку
          </h1>
          <p className="mt-6 font-serif italic text-brand-ink2 max-w-xl mx-auto">
            «Збережемо для вас найкращий столик або зал — лишається тільки прийти».
          </p>
          <GoldDivider className="mt-10 max-w-md mx-auto" />
        </div>
      </section>

      <section className="py-20" data-testid="booking-section">
        <div className="max-w-3xl mx-auto px-6">
          <div className="flex gap-2 mb-12 border border-gold-faint p-1">
            <button
              onClick={() => setType("table")}
              data-testid="booking-type-table"
              className={`flex-1 py-3 text-[11px] uppercase tracking-[0.25em] transition-colors ${type === "table" ? "bg-brand-gold text-brand-bg" : "text-brand-ink2 hover:text-brand-gold"}`}
            >Столик</button>
            <button
              onClick={() => setType("banquet")}
              data-testid="booking-type-banquet"
              className={`flex-1 py-3 text-[11px] uppercase tracking-[0.25em] transition-colors ${type === "banquet" ? "bg-brand-gold text-brand-bg" : "text-brand-ink2 hover:text-brand-gold"}`}
            >Банкет</button>
          </div>

          {submitted ? (
            <div className="text-center py-16 border border-gold-faint" data-testid="booking-success">
              <CheckCircle2 size={56} strokeWidth={1.2} className="mx-auto text-brand-gold" />
              <h2 className="mt-8 font-serif text-3xl md:text-4xl text-brand-ink">Дякуємо за бронювання!</h2>
              <p className="mt-4 max-w-md mx-auto text-brand-ink2">
                Наш менеджер зв'яжеться з вами найближчим часом для підтвердження.
              </p>
              <button
                onClick={() => { setSubmitted(false); setForm({ name: "", phone: "", date: "", time: "", guests: 2, event_type: "Весілля", comment: "" }); }}
                data-testid="booking-new-request"
                className="mt-10 inline-flex items-center px-8 py-3 border border-brand-gold text-brand-gold text-[11px] uppercase tracking-[0.25em] hover:bg-brand-gold hover:text-brand-bg transition-colors"
              >
                Нова заявка
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-8" data-testid="booking-form">
              <div className="grid md:grid-cols-2 gap-8">
                <Field label="Ім'я" testid="field-name">
                  <input className={baseInput} required value={form.name} onChange={set("name")} data-testid="booking-input-name" />
                </Field>
                <Field label="Телефон" testid="field-phone">
                  <input className={baseInput} type="tel" required placeholder="+380 ..." value={form.phone} onChange={set("phone")} data-testid="booking-input-phone" />
                </Field>
                <Field label="Дата" testid="field-date">
                  <input className={baseInput} type="date" required value={form.date} onChange={set("date")} data-testid="booking-input-date" />
                </Field>
                <Field label="Час" testid="field-time">
                  <input className={baseInput} type="time" required value={form.time} onChange={set("time")} data-testid="booking-input-time" />
                </Field>
                <Field label="Кількість гостей" testid="field-guests">
                  <input className={baseInput} type="number" min="1" max="200" required value={form.guests} onChange={set("guests")} data-testid="booking-input-guests" />
                </Field>
                {type === "banquet" && (
                  <Field label="Тип події" testid="field-event">
                    <select className={baseInput} value={form.event_type} onChange={set("event_type")} data-testid="booking-input-event-type">
                      {eventOptions.map(o => <option key={o} value={o} className="bg-brand-bg text-brand-ink">{o}</option>)}
                    </select>
                  </Field>
                )}
              </div>
              <Field label="Коментар" testid="field-comment">
                <textarea className={baseInput + " resize-none"} rows="3" value={form.comment} onChange={set("comment")} placeholder="Особливі побажання…" data-testid="booking-input-comment" />
              </Field>

              {error && <div className="text-sm text-red-400" data-testid="booking-error">{error}</div>}

              <button
                type="submit"
                disabled={submitting}
                data-testid="booking-submit"
                className="w-full md:w-auto inline-flex items-center justify-center px-12 py-4 bg-brand-gold text-brand-bg text-xs uppercase tracking-[0.28em] hover:bg-brand-goldLight transition-colors disabled:opacity-50"
              >
                {submitting ? "Надсилаємо…" : "Надіслати заявку"}
              </button>
            </form>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
