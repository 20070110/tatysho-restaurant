import React from "react";
import { Instagram, Phone, Mail, MapPin, Clock } from "lucide-react";
import { SiteLayout } from "../components/SiteLayout";
import { GoldDivider } from "../components/Ornaments";

const rows = [
  { Icon: MapPin, label: "Адреса", value: "Білогородка, вул. Фізкультурна, 2Б", href: "https://maps.google.com/?q=Білогородка+Фізкультурна+2Б" },
  { Icon: Phone, label: "Телефон", value: "+380 (50) 201-02-47", href: "tel:+380502010247" },
  { Icon: Mail, label: "Email", value: "tatysho.rest@gmail.com", href: "mailto:tatysho.rest@gmail.com" },
  { Icon: Instagram, label: "Instagram", value: "@ta_ty_sho.rest", href: "https://instagram.com/ta_ty_sho.rest" },
  { Icon: Clock, label: "Графік роботи", value: "Щодня 10:00 – 23:00", href: null },
];

export default function Contacts() {
  return (
    <SiteLayout>
      <section className="py-24 md:py-32 border-b border-gold-faint" data-testid="contacts-hero">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="text-[11px] uppercase tracking-[0.4em] text-brand-gold mb-6">Контакти</div>
          <h1 className="font-serif text-5xl md:text-7xl text-brand-ink leading-[1.02]">Знайдіть нас</h1>
          <p className="mt-6 font-serif italic text-brand-ink2 max-w-xl mx-auto">
            «Ми завжди раді вас бачити — приходьте, як до себе додому».
          </p>
          <GoldDivider className="mt-10 max-w-md mx-auto" />
        </div>
      </section>

      <section className="py-20" data-testid="contacts-grid">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid lg:grid-cols-2 gap-12">
          <div className="space-y-2">
            {rows.map(({ Icon, label, value, href }, i) => (
              <div key={label} className="flex items-start gap-6 py-6 border-b border-gold-faint" data-testid={`contact-row-${i}`}>
                <Icon size={22} strokeWidth={1.3} className="text-brand-gold mt-1 shrink-0" />
                <div className="flex-1">
                  <div className="text-[11px] uppercase tracking-[0.25em] text-brand-ink2/60">{label}</div>
                  {href ? (
                    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="font-serif text-2xl text-brand-ink hover:text-brand-gold transition-colors">
                      {value}
                    </a>
                  ) : (
                    <div className="font-serif text-2xl text-brand-ink">{value}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="border border-gold-faint overflow-hidden h-[460px] lg:h-auto" data-testid="contacts-map">
            <iframe
              title="Карта Google — ТА ТИ ШО"
              src="https://www.google.com/maps?q=Білогородка+Фізкультурна+2Б&output=embed"
              className="w-full h-full map-dark"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
