import React from "react";
import { Link } from "react-router-dom";
import { SiteLayout } from "../components/SiteLayout";
import { GoldDivider, VyshyvankaMandala } from "../components/Ornaments";
import { Heart, Cake, Baby, Briefcase, Award, PartyPopper, ChevronRight } from "lucide-react";

const events = [
  { Icon: Heart, title: "Весілля", text: "Атмосфера, тепло і смак, що залишаються у спогадах назавжди." },
  { Icon: Cake, title: "Дні народження", text: "Камерні зустрічі або великі святкування — все продумаємо разом." },
  { Icon: Baby, title: "Хрестини", text: "Спокій, затишок та родинна атмосфера для важливого дня." },
  { Icon: Briefcase, title: "Корпоративи", text: "Простір для команди — від кофе-брейку до повноцінного банкету." },
  { Icon: Award, title: "Ювілеї", text: "Особлива увага до деталей, які роблять вечір неперевершеним." },
  { Icon: PartyPopper, title: "Дитячі свята", text: "Весело, смачно і безпечно — окрема програма для маленьких гостей." },
];

export default function Banquets() {
  return (
    <SiteLayout>
      <section className="relative py-24 md:py-32 overflow-hidden border-b border-gold-faint" data-testid="banquets-hero">
        <VyshyvankaMandala className="absolute -left-32 -top-20 w-[520px] h-[520px] text-brand-burgundy/30 animate-spin-slow" />
        <div className="relative max-w-7xl mx-auto px-6 md:px-12 grid lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <div className="text-[11px] uppercase tracking-[0.4em] text-brand-gold mb-6">Банкети та події</div>
            <h1 className="font-serif text-5xl md:text-7xl text-brand-ink leading-[1.02]">
              Святкуйте важливі <br /> події <span className="italic text-gold-gradient">разом із нами.</span>
            </h1>
          </div>
          <div className="lg:col-span-4 text-brand-ink2 leading-relaxed">
            <p>
              Окремий зал, тераса або весь ресторан — допоможемо обрати формат, скласти меню та зробити день,
              про який гості говоритимуть ще довго.
            </p>
            <GoldDivider className="mt-6" />
          </div>
        </div>
      </section>

      <section className="py-20" data-testid="banquets-grid">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-brand-gold/10">
          {events.map(({ Icon, title, text }, i) => (
            <div key={title} className="bg-brand-bg p-10 group hover:bg-gradient-to-br hover:from-brand-burgundyDeep hover:to-brand-bg2 transition-colors duration-500" data-testid={`event-${i}`}>
              <Icon size={32} strokeWidth={1.3} className="text-brand-gold" />
              <h3 className="mt-8 font-serif text-2xl text-brand-ink">{title}</h3>
              <p className="mt-3 text-sm text-brand-ink2 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative py-28 border-t border-gold-faint" data-testid="banquets-cta">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="font-serif text-4xl md:text-5xl text-brand-ink leading-tight">
            Залиште заявку — підготуємо <br /> <span className="italic text-gold-gradient">особливу пропозицію</span>.
          </h2>
          <p className="mt-6 text-brand-ink2">Наш менеджер зв'яжеться з вами найближчим часом для обговорення деталей.</p>
          <div className="mt-10">
            <Link to="/booking?type=banquet" data-testid="banquets-cta-button" className="inline-flex items-center gap-3 px-10 py-4 bg-brand-gold text-brand-bg text-xs uppercase tracking-[0.28em] hover:bg-brand-goldLight transition-colors">
              Замовити банкет <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
