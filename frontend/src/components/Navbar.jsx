import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu as MenuIcon, X } from "lucide-react";

const links = [
  { to: "/", label: "Головна" },
  { to: "/menu", label: "Меню" },
  { to: "/banquets", label: "Банкети" },
  { to: "/reviews", label: "Відгуки" },
  { to: "/contacts", label: "Контакти" },
];

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-brand-bg/70 border-b border-gold-faint">
      <div className="max-w-7xl mx-auto px-6 md:px-12 h-20 flex items-center justify-between">
        <Link to="/" data-testid="navbar-logo" className="flex items-baseline gap-2 group">
          <span className="font-serif text-2xl tracking-tight text-brand-ink">ТА ТИ ШО</span>
          <span className="text-[10px] uppercase tracking-[0.25em] text-brand-gold hidden sm:inline">Ресторан</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              data-testid={`nav-${l.to.replace("/", "") || "home"}`}
              className={({ isActive }) =>
                `text-xs uppercase tracking-[0.22em] transition-colors ${
                  isActive ? "text-brand-gold" : "text-brand-ink2 hover:text-brand-gold"
                }`
              }
              end={l.to === "/"}
            >
              {l.label}
            </NavLink>
          ))}
          <Link
            to="/booking"
            data-testid="navbar-book-cta"
            className="ml-2 inline-flex items-center justify-center px-5 py-2.5 text-[11px] uppercase tracking-[0.25em] border border-brand-gold text-brand-gold hover:bg-brand-gold hover:text-brand-bg transition-all duration-300"
          >
            Бронювання
          </Link>
        </nav>
        <button
          data-testid="navbar-mobile-toggle"
          className="md:hidden text-brand-ink"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={24} /> : <MenuIcon size={24} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-gold-faint bg-brand-bg">
          <div className="px-6 py-6 flex flex-col gap-5">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                data-testid={`nav-mobile-${l.to.replace("/", "") || "home"}`}
                className={({ isActive }) =>
                  `text-sm uppercase tracking-[0.22em] ${isActive ? "text-brand-gold" : "text-brand-ink2"}`
                }
                end={l.to === "/"}
              >
                {l.label}
              </NavLink>
            ))}
            <Link
              to="/booking"
              onClick={() => setOpen(false)}
              data-testid="navbar-mobile-book-cta"
              className="mt-2 inline-flex items-center justify-center px-5 py-3 text-xs uppercase tracking-[0.25em] border border-brand-gold text-brand-gold"
            >
              Бронювання
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
