import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, MapPin, Clock, Phone, Sparkles } from "lucide-react";
import { SiteLayout } from "../components/SiteLayout";
import { VyshyvankaMandala } from "../components/Ornaments";
import { HeroLogo, DiamondRibbon } from "../components/Logo";

const SIGN_BG = "https://customer-assets.emergentagent.com/job_tatysho-premium/artifacts/rzynhv32_38D31347-3115-4072-B021-8BEFC205A78B.jpeg";

const features = [
  { num: "01", title: "Затишна атмосфера", text: "Камерний інтер'єр, теплий світ і простір для розмов, що тривають довго." },
  { num: "02", title: "Кухня з характером", text: "Українські рецепти, європейська подача, продукти від перевірених постачальників." },
  { num: "03", title: "Уважний сервіс", text: "Команда, яка пам'ятає ваші смаки та робить кожен візит особливим." },
];

const services = [
  "Сніданки", "Бізнес-ланчі", "Тераса", "Банкети", "Корпоративи", "Святкові заходи", "Доставка",
];

export default function Home() {
  return (
    <SiteLayout>
      {/* HERO with restaurant sign background */}
      <section className="relative min-h-[100vh] flex items-center overflow-hidden" data-testid="hero-section">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${SIGN_BG})` }}
          aria-hidden="true"
        />
        {/* Vignette + dark gradient overlay for legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/65 to-black/90" aria-hidden="true" />
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true" style={{
          background: "radial-gradient(ellipse at center, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.85) 100%)"
        }} />
        {/* Warm gold glow */}
        <div className="absolute inset-0 pointer-events-none mix-blend-soft-light" aria-hidden="true" style={{
          background: "radial-gradient(circle at 50% 45%, rgba(212,175,55,0.18), transparent 55%)"
        }} />

        <VyshyvankaMandala className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] text-brand-gold/[0.06]" />

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-32 w-full">
          <div className="flex flex-col items-center text-center animate-fade-up">
            <div className="flex items-center justify-center gap-3 text-[10px] sm:text-xs uppercase tracking-[0.4em] text-brand-gold mb-8">
              <span className="h-px w-10 bg-brand-gold/60" />
              Білогородка · Київська область
              <span className="h-px w-10 bg-brand-gold/60" />
            </div>

            <HeroLogo />

            <div className="mt-8 max-w-2xl px-6">
              <div className="flex items-center justify-center gap-3 text-brand-gold/70 text-xs mb-3">
                <span className="h-px w-12 bg-brand-gold/40" />
                <span className="rotate-45 inline-block w-1.5 h-1.5 bg-brand-gold/60" />
                <span className="h-px w-12 bg-brand-gold/40" />
              </div>
              <p className="font-serif italic text-lg md:text-2xl text-brand-ink leading-relaxed" style={{ textShadow: "0 2px 14px rgba(0,0,0,0.65)" }}>
                Смачна українська та європейська кухня <br /> в самому серці Білогородки
              </p>
            </div>

            <div className="mt-12 flex flex-wrap justify-center gap-4" data-testid="hero-cta-group">
              <Link to="/menu" data-testid="hero-cta-menu" className="group inline-flex items-center gap-3 px-8 py-4 bg-brand-gold text-brand-bg text-xs uppercase tracking-[0.28em] hover:bg-brand-goldLight transition-colors shadow-[0_10px_40px_-10px_rgba(212,175,55,0.6)]">
                Переглянути меню <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/booking" data-testid="hero-cta-book" className="group inline-flex items-center gap-3 px-8 py-4 border border-brand-gold text-brand-gold text-xs uppercase tracking-[0.28em] hover:bg-brand-gold hover:text-brand-bg transition-colors backdrop-blur-sm bg-black/30">
                Бронювання столика <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/banquets" data-testid="hero-cta-banquet" className="group inline-flex items-center gap-3 px-8 py-4 border border-white/20 text-brand-ink2 text-xs uppercase tracking-[0.28em] hover:border-brand-gold hover:text-brand-gold transition-colors backdrop-blur-sm bg-black/30">
                Замовити банкет <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom info strip */}
        <div className="absolute bottom-0 left-0 right-0 z-10 border-t border-brand-gold/20 bg-black/55 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 md:px-12 py-5 grid grid-cols-2 md:grid-cols-3 gap-4 text-[11px] uppercase tracking-[0.2em] text-brand-ink2">
            <div className="flex items-center gap-3"><MapPin size={14} className="text-brand-gold shrink-0" /><span>Білогородка · Київська обл.</span></div>
            <div className="hidden md:flex items-center gap-3"><Clock size={14} className="text-brand-gold shrink-0" /><span>Щодня 10:00 – 23:00</span></div>
            <a href="tel:+380502010247" className="flex items-center gap-3 hover:text-brand-gold transition-colors justify-end md:justify-end">
              <Phone size={14} className="text-brand-gold shrink-0" /><span>+38 (050) 201-02-47</span>
            </a>
          </div>
        </div>
      </section>

      {/* SERVICES TAGS */}
      <section className="py-20 border-b border-gold-faint" data-testid="services-section">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-4 text-[11px] uppercase tracking-[0.4em] text-brand-gold mb-6">
            <Sparkles size={14} /> Послуги ресторану
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {services.map((s) => (
              <span key={s} className="text-[11px] uppercase tracking-[0.22em] px-4 py-2 border border-gold-faint text-brand-ink2/90 hover:border-brand-gold hover:text-brand-gold transition-colors">
                {s}
              </span>
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <DiamondRibbon className="w-48 h-3" count={9} />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-24" data-testid="features-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid md:grid-cols-3 gap-px bg-brand-gold/10">
          {features.map((f) => (
            <div key={f.num} className="bg-brand-bg p-10 md:p-12 group hover:bg-brand-bg2 transition-colors">
              <div className="font-serif text-6xl text-gold-gradient">{f.num}</div>
              <h3 className="mt-6 font-serif text-2xl text-brand-ink">{f.title}</h3>
              <p className="mt-4 text-brand-ink2 leading-relaxed text-sm">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA STRIP */}
      <section className="relative py-32 overflow-hidden border-y border-gold-faint">
        <VyshyvankaMandala className="absolute -right-20 -top-20 w-[420px] h-[420px] text-brand-gold/[0.07] animate-spin-slow" />
        <div className="max-w-5xl mx-auto px-6 text-center relative">
          <div className="text-[11px] uppercase tracking-[0.4em] text-brand-gold">Бронювання столика</div>
          <h2 className="mt-6 font-serif text-4xl md:text-6xl text-brand-ink leading-tight">
            Залиште місце за столом — <br /> ми подбаємо про решту.
          </h2>
          <div className="mt-8 flex justify-center">
            <DiamondRibbon className="w-40 h-3" count={7} />
          </div>
          <div className="mt-10">
            <Link to="/booking" data-testid="home-cta-book-strip" className="inline-flex items-center gap-3 px-10 py-4 bg-brand-gold text-brand-bg text-xs uppercase tracking-[0.28em] hover:bg-brand-goldLight transition-colors">
              Забронювати столик <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
