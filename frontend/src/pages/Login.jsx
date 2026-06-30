import React from "react";
import { useLocation } from "react-router-dom";
import { LogIn } from "lucide-react";
import { SiteLayout } from "../components/SiteLayout";
import { GoldDivider } from "../components/Ornaments";

export default function Login() {
  const location = useLocation();
  const error = location.state?.error;

  const handleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/admin";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <SiteLayout>
      <section className="py-32" data-testid="login-section">
        <div className="max-w-md mx-auto px-6 text-center">
          <div className="text-[11px] uppercase tracking-[0.4em] text-brand-gold mb-6">Адмін-панель</div>
          <h1 className="font-serif text-4xl md:text-5xl text-brand-ink leading-[1.05]">Вхід</h1>
          <p className="mt-6 text-brand-ink2 leading-relaxed">
            Доступ лише для адміністраторів ресторану. Увійдіть через ваш Google акаунт.
          </p>
          <GoldDivider className="mt-8" />
          {error && <div className="mt-6 text-sm text-red-400" data-testid="login-error">{error}</div>}
          <button
            onClick={handleLogin}
            data-testid="login-google-button"
            className="mt-10 inline-flex items-center gap-3 px-10 py-4 bg-brand-gold text-brand-bg text-xs uppercase tracking-[0.28em] hover:bg-brand-goldLight transition-colors"
          >
            <LogIn size={16} /> Увійти через Google
          </button>
        </div>
      </section>
    </SiteLayout>
  );
}
