import React from "react";
import { Link } from "react-router-dom";

// Small horizontal vyshyvanka diamond ribbon (gold + burgundy)
export const DiamondRibbon = ({ className = "", count = 5 }) => (
  <svg viewBox={`0 0 ${count * 14} 12`} className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    {Array.from({ length: count }).map((_, i) => {
      const x = i * 14 + 7;
      const colors = ["#D4AF37", "#8B1A21", "#D4AF37", "#5C131A", "#D4AF37"];
      const color = colors[i % colors.length];
      return (
        <g key={i} transform={`translate(${x} 6)`}>
          <rect x="-4" y="-4" width="8" height="8" transform="rotate(45)" fill={color} fillOpacity="0.92" />
          <rect x="-1.5" y="-1.5" width="3" height="3" transform="rotate(45)" fill="#0A0808" />
        </g>
      );
    })}
  </svg>
);

// Minimalist gold trident (Ukrainian Тризуб) mark
export const Trident = ({ className = "" }) => (
  <svg viewBox="0 0 32 32" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g fill="currentColor">
      <path d="M16 2 L17.5 4 L17.5 24 L14.5 24 L14.5 4 Z" />
      <path d="M4 4 L7 4 L7 18 Q7 22 11 22 L14.5 22 L14.5 24.5 L11 24.5 Q4 24.5 4 18 Z" />
      <path d="M28 4 L25 4 L25 18 Q25 22 21 22 L17.5 22 L17.5 24.5 L21 24.5 Q28 24.5 28 18 Z" />
      <circle cx="16" cy="28" r="1.2" />
      <circle cx="6" cy="28" r="1" />
      <circle cx="26" cy="28" r="1" />
    </g>
  </svg>
);

// Unified logo mark — single Playfair font for "ТА ТИ ШО", small trident + diamond ornament
export const Logo = ({ size = "md", showTagline = true }) => {
  const sizes = {
    sm: { text: "text-xl", trident: "w-3.5 h-3.5", ribbon: "w-14 h-2.5" },
    md: { text: "text-2xl md:text-[1.6rem]", trident: "w-4 h-4", ribbon: "w-16 h-3" },
    lg: { text: "text-3xl", trident: "w-5 h-5", ribbon: "w-20 h-3" },
  }[size] || {};
  return (
    <Link to="/" data-testid="navbar-logo" className="group inline-flex items-center gap-3 select-none">
      <div className="flex flex-col items-center gap-1">
        <Trident className={`${sizes.trident} text-brand-gold`} />
        <DiamondRibbon className={`${sizes.ribbon} hidden sm:block opacity-90 group-hover:opacity-100 transition-opacity`} count={5} />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`font-display font-bold tracking-[0.06em] text-gold-gradient ${sizes.text}`}>
          ТА ТИ ШО
        </span>
        {showTagline && (
          <span className="mt-1 text-[9px] uppercase tracking-[0.32em] text-brand-ink2/70">
            Ресторан · Білогородка
          </span>
        )}
      </div>
    </Link>
  );
};

// Large hero logo — uniform style, no italic
export const HeroLogo = () => (
  <div className="relative inline-flex flex-col items-center" data-testid="hero-logo">
    <div className="flex items-center gap-4 mb-6">
      <DiamondRibbon className="w-24 md:w-32 h-4 md:h-5" count={6} />
      <Trident className="w-8 md:w-10 h-8 md:h-10 text-brand-gold" />
      <DiamondRibbon className="w-24 md:w-32 h-4 md:h-5" count={6} />
    </div>
    <h1 className="font-display font-bold text-5xl sm:text-6xl md:text-7xl lg:text-[8.5rem] leading-[0.95] tracking-[0.04em] text-gold-gradient whitespace-nowrap" style={{ textShadow: "0 4px 30px rgba(0,0,0,0.7), 0 0 60px rgba(212,175,55,0.25)" }}>
      ТА ТИ ШО
    </h1>
    <div className="mt-6">
      <DiamondRibbon className="w-48 md:w-64 h-4 md:h-5" count={9} />
    </div>
  </div>
);
