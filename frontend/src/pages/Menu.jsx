import React, { useEffect, useState, useMemo } from "react";
import { api } from "../lib/api";
import { SiteLayout } from "../components/SiteLayout";
import { VyshyvankaBand, GoldDivider } from "../components/Ornaments";

const CategoryNav = ({ categories, active, onSelect }) => (
  <div className="sticky top-20 z-30 bg-brand-bg/90 backdrop-blur-md border-b border-gold-faint -mx-6 md:-mx-12 px-6 md:px-12">
    <div className="flex gap-2 md:gap-6 overflow-x-auto py-4 no-scrollbar">
      {categories.map((c) => (
        <button
          key={c}
          onClick={() => onSelect(c)}
          data-testid={`menu-cat-${c}`}
          className={`shrink-0 text-[11px] uppercase tracking-[0.25em] px-4 py-2 border transition-colors ${
            active === c ? "border-brand-gold text-brand-gold" : "border-transparent text-brand-ink2 hover:text-brand-gold"
          }`}
        >
          {c}
        </button>
      ))}
    </div>
  </div>
);

const MenuRow = ({ item }) => (
  <div className="group py-6 border-b border-gold-faint last:border-b-0" data-testid={`menu-item-${item.id}`}>
    <div className="flex items-baseline gap-4">
      <h3 className="font-serif text-xl md:text-2xl text-brand-ink shrink-0">{item.name}</h3>
      <span className="flex-1 dotted-leader h-3 mb-1" />
      <div className="font-serif text-xl md:text-2xl text-gold-gradient shrink-0">{item.price} ₴</div>
    </div>
    <div className="mt-2 flex items-baseline justify-between gap-6">
      <p className="text-sm text-brand-ink2 leading-relaxed max-w-2xl">{item.description}</p>
      {item.weight && <span className="text-[11px] uppercase tracking-[0.22em] text-brand-ink2/60 shrink-0">{item.weight}</span>}
    </div>
  </div>
);

export default function Menu() {
  const [data, setData] = useState({ categories: [], items: [] });
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/menu");
        setData(data);
        if (data.categories?.length) setActive(data.categories[0]);
      } finally { setLoading(false); }
    })();
  }, []);

  const grouped = useMemo(() => {
    const map = {};
    for (const it of data.items) {
      (map[it.category] ||= []).push(it);
    }
    return map;
  }, [data.items]);

  return (
    <SiteLayout>
      <section className="relative pt-20 pb-12 border-b border-gold-faint" data-testid="menu-hero">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <div className="text-[11px] uppercase tracking-[0.4em] text-brand-gold">Ресторанна карта</div>
          <h1 className="mt-6 font-serif text-5xl md:text-7xl text-brand-ink leading-[1.05]">Меню</h1>
          <p className="mt-6 font-serif italic text-brand-ink2 max-w-xl mx-auto">
            «Кожна страва — це історія, написана смаком, теплом і пам'яттю».
          </p>
          <GoldDivider className="mt-10 max-w-md mx-auto" />
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 md:px-12 pb-24" data-testid="menu-content">
        <CategoryNav categories={data.categories} active={active} onSelect={setActive} />
        {loading ? (
          <div className="py-24 text-center text-brand-ink2">Завантаження меню…</div>
        ) : (
          data.categories.map((cat) => (
            <div key={cat} id={cat} className={`pt-16 ${active && active !== cat ? "hidden md:block" : ""}`}>
              <div className="flex items-center gap-6 mb-8">
                <h2 className="font-serif text-3xl md:text-4xl text-brand-gold">{cat}</h2>
                <span className="h-px flex-1 bg-brand-gold/30" />
                <span className="text-[11px] uppercase tracking-[0.22em] text-brand-ink2/60">
                  {(grouped[cat] || []).length} страв
                </span>
              </div>
              <div className="divide-y divide-gold-faint">
                {(grouped[cat] || []).map((it) => <MenuRow key={it.id} item={it} />)}
              </div>
            </div>
          ))
        )}
      </section>
      <div className="text-brand-gold/30">
        <VyshyvankaBand className="w-full h-6" />
      </div>
    </SiteLayout>
  );
}
