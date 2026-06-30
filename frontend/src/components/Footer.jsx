import React from "react";
import { Link } from "react-router-dom";
import { Instagram, Phone, Mail, MapPin, Clock } from "lucide-react";
import { VyshyvankaBand } from "./Ornaments";

export const Footer = () => (
  <footer className="relative mt-32 border-t border-gold-faint bg-brand-bg2" data-testid="site-footer">
    <div className="text-brand-gold/30 overflow-hidden">
      <VyshyvankaBand className="w-full h-6" />
    </div>
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 grid md:grid-cols-3 gap-12">
      <div>
        <div className="font-serif text-3xl text-brand-ink">ТА ТИ ШО</div>
        <div className="mt-2 text-xs uppercase tracking-[0.25em] text-brand-gold">Ресторан · Білогородка</div>
        <p className="mt-6 text-sm text-brand-ink2 leading-relaxed max-w-xs">
          Смачна українська та європейська кухня в самому серці Білогородки.
        </p>
      </div>
      <div className="space-y-3 text-sm text-brand-ink2">
        <div className="flex items-start gap-3"><MapPin size={16} className="text-brand-gold mt-0.5" /><span>Білогородка, вул. Фізкультурна, 2Б</span></div>
        <a href="tel:+380502010247" className="flex items-start gap-3 hover:text-brand-gold transition-colors" data-testid="footer-phone"><Phone size={16} className="text-brand-gold mt-0.5" /><span>+380 (50) 201-02-47</span></a>
        <a href="mailto:tatysho.rest@gmail.com" className="flex items-start gap-3 hover:text-brand-gold transition-colors" data-testid="footer-email"><Mail size={16} className="text-brand-gold mt-0.5" /><span>tatysho.rest@gmail.com</span></a>
        <a href="https://instagram.com/ta_ty_sho.rest" target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 hover:text-brand-gold transition-colors" data-testid="footer-instagram"><Instagram size={16} className="text-brand-gold mt-0.5" /><span>@ta_ty_sho.rest</span></a>
        <div className="flex items-start gap-3"><Clock size={16} className="text-brand-gold mt-0.5" /><span>Щодня 10:00 – 23:00</span></div>
      </div>
      <div className="text-sm">
        <div className="text-xs uppercase tracking-[0.25em] text-brand-gold">Навігація</div>
        <ul className="mt-4 space-y-2 text-brand-ink2">
          <li><Link to="/menu" className="hover:text-brand-gold">Меню</Link></li>
          <li><Link to="/banquets" className="hover:text-brand-gold">Банкети та події</Link></li>
          <li><Link to="/reviews" className="hover:text-brand-gold">Відгуки гостей</Link></li>
          <li><Link to="/booking" className="hover:text-brand-gold">Онлайн-бронювання</Link></li>
          <li><Link to="/contacts" className="hover:text-brand-gold">Контакти</Link></li>
          <li><Link to="/login" className="hover:text-brand-gold opacity-60">Адмін</Link></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-gold-faint">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-6 text-[11px] uppercase tracking-[0.25em] text-brand-ink2/60 flex flex-wrap justify-between gap-3">
        <span>© {new Date().getFullYear()} ТА ТИ ШО. Усі права захищені.</span>
        <span>Смачно як у мами, але краще</span>
      </div>
    </div>
  </footer>
);
