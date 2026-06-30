import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Sparkles } from "lucide-react";
import { SiteLayout } from "../components/SiteLayout";
import { VyshyvankaMandala, VyshyvankaBand, GoldDivider } from "../components/Ornaments";
import { HeroLogo, DiamondRibbon } from "../components/Logo";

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
      {/* HERO */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden" data-testid="hero-section">
        <VyshyvankaMandala className="absolute -right-32 -top-20 w-[640px] h-[640px] text-brand-gold/[0.08] animate-spin-slow" />
        <VyshyvankaMandala className="absolute -left-40 -bottom-32 w-[520px] h-[520px] text-brand-burgundy/30 animate-spin-slow" />
        <div className="absolute inset-0 bg-grain opacity-30 pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-32 grid lg:grid-cols-12 gap-10 items-end w-full">
          <div className="lg:col-span-8 animate-fade-up">
            <div className="text-xs uppercase tracking-[0.4em] text-brand-gold flex items-center gap-3 mb-8">
              <span className="h-px w-10 bg-brand-gold/60" />
              Білогородка · Київська область
            </div>
            <HeroLogo />
            <p className="mt-10 font-serif italic text-xl md:text-2xl text-brand-ink2 max-w-xl leading-relaxed">
              «Смачна українська та європейська кухня в самому серці Білогородки»
            </p>
            <div className="mt-12 flex flex-wrap gap-4" data-testid="hero-cta-group">
              <Link to="/menu" data-testid="hero-cta-menu" className="group inline-flex items-center gap-3 px-8 py-4 bg-brand-gold text-brand-bg text-xs uppercase tracking-[0.28em] hover:bg-brand-goldLight transition-colors">
                Переглянути меню <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/booking" data-testid="hero-cta-book" className="group inline-flex items-center gap-3 px-8 py-4 border border-brand-gold text-brand-gold text-xs uppercase tracking-[0.28em] hover:bg-brand-gold hover:text-brand-bg transition-colors">
                Забронювати столик <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/banquets" data-testid="hero-cta-banquet" className="group inline-flex items-center gap-3 px-8 py-4 border border-brand-burgundy/60 text-brand-ink2 text-xs uppercase tracking-[0.28em] hover:border-brand-gold hover:text-brand-gold transition-colors">
                Замовити банкет <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-col gap-6 text-right text-sm text-brand-ink2 animate-fade-up" style={{ animationDelay: "150ms" }}>
            <div>
              <div className="font-serif text-5xl text-gold-gradient">10·23</div>
              <div className="mt-2 text-[11px] uppercase tracking-[0.3em] text-brand-gold">Щодня · Без вихідних</div>
            </div>
            <GoldDivider className="ml-auto w-48" />
            <div>
              <div className="font-serif text-5xl text-brand-ink">★ 4.4</div>
              <div className="mt-2 text-[11px] uppercase tracking-[0.3em] text-brand-ink2/70">Оцінка гостей</div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 text-brand-gold/30">
          <VyshyvankaBand className="w-full h-6" />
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
