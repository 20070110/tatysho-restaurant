import React from "react";

// Geometric Vyshyvanka-inspired SVG ornament (eight-pointed stars + crosses)
export const VyshyvankaPanel = ({ className = "" }) => (
  <svg viewBox="0 0 600 120" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <pattern id="vp-star" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M30 6 L36 24 L54 30 L36 36 L30 54 L24 36 L6 30 L24 24 Z" />
          <rect x="14" y="14" width="32" height="32" transform="rotate(45 30 30)" />
          <circle cx="30" cy="30" r="2" fill="currentColor" />
        </g>
      </pattern>
    </defs>
    <rect width="600" height="120" fill="url(#vp-star)" />
  </svg>
);

export const VyshyvankaBand = ({ className = "" }) => (
  <svg viewBox="0 0 1200 24" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="none">
    <g fill="none" stroke="currentColor" strokeWidth="1">
      {Array.from({ length: 30 }).map((_, i) => (
        <g key={i} transform={`translate(${i * 40 + 4} 2)`}>
          <path d="M16 0 L20 8 L28 12 L20 16 L16 24 L12 16 L4 12 L12 8 Z" />
        </g>
      ))}
    </g>
  </svg>
);

export const VyshyvankaMandala = ({ className = "" }) => (
  <svg viewBox="0 0 400 400" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1">
      <circle cx="200" cy="200" r="190" />
      <circle cx="200" cy="200" r="150" />
      <circle cx="200" cy="200" r="100" />
      <circle cx="200" cy="200" r="60" />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i * 22.5 * Math.PI) / 180;
        const x1 = 200 + Math.cos(a) * 60;
        const y1 = 200 + Math.sin(a) * 60;
        const x2 = 200 + Math.cos(a) * 190;
        const y2 = 200 + Math.sin(a) * 190;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
      })}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * 45 * Math.PI) / 180;
        const cx = 200 + Math.cos(a) * 125;
        const cy = 200 + Math.sin(a) * 125;
        return (
          <g key={`s${i}`} transform={`translate(${cx} ${cy})`}>
            <path d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4 Z" />
          </g>
        );
      })}
    </g>
  </svg>
);

export const GoldDivider = ({ className = "" }) => (
  <div className={`flex items-center gap-4 ${className}`} aria-hidden="true">
    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-brand-gold/40" />
    <svg width="20" height="20" viewBox="0 0 20 20" className="text-brand-gold">
      <path d="M10 1 L12 8 L19 10 L12 12 L10 19 L8 12 L1 10 L8 8 Z" fill="currentColor" />
    </svg>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-brand-gold/40" />
  </div>
);
