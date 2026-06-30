import React, { useEffect, useState } from "react";
import { Star, Quote } from "lucide-react";
import { api } from "../lib/api";
import { SiteLayout } from "../components/SiteLayout";
import { GoldDivider } from "../components/Ornaments";

export default function Reviews() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get("/reviews").then(({ data }) => setItems(data)).catch(() => {});
  }, []);

  return (
    <SiteLayout>
      <section className="relative py-24 md:py-32 border-b border-gold-faint" data-testid="reviews-hero">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="text-[11px] uppercase tracking-[0.4em] text-brand-gold mb-6">Відгуки гостей</div>
          <h1 className="font-serif text-5xl md:text-7xl text-brand-ink leading-[1.02]">
            Гості про нас
          </h1>
          <div className="mt-10 inline-flex items-center gap-4">
            <div className="flex gap-1 text-brand-gold">
              {[1,2,3,4].map(i => <Star key={i} size={22} fill="currentColor" strokeWidth={0} />)}
              <Star size={22} fill="currentColor" strokeWidth={0} className="opacity-40" />
            </div>
            <div className="font-serif text-4xl text-gold-gradient">4.4 / 5</div>
          </div>
          <GoldDivider className="mt-8 max-w-sm mx-auto" />
        </div>
      </section>

      <section className="py-24" data-testid="reviews-grid">
        <div className="max-w-6xl mx-auto px-6 md:px-12 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((r, i) => (
            <article
              key={r.id || i}
              data-testid={`review-card-${i}`}
              className="relative border border-gold-faint p-8 hover:border-brand-gold transition-colors group bg-brand-bg2/40"
            >
              <Quote size={28} className="text-brand-gold/60" />
              <p className="mt-4 text-brand-ink2 leading-relaxed">"{r.text}"</p>
              <div className="mt-8 flex items-center justify-between">
                <div>
                  <div className="font-serif text-lg text-brand-ink">{r.author}</div>
                  <div className="text-[11px] uppercase tracking-[0.22em] text-brand-ink2/60">Гість ресторану</div>
                </div>
                <div className="flex gap-0.5 text-brand-gold">
                  {Array.from({ length: 5 }).map((_, k) => (
                    <Star key={k} size={12} fill="currentColor" strokeWidth={0} className={k < Math.round(r.rating || 5) ? "" : "opacity-30"} />
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
