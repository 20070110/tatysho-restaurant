import React, { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

// REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
export default function AuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;
    const hash = location.hash || window.location.hash;
    const m = hash.match(/session_id=([^&]+)/);
    if (!m) {
      navigate("/login", { replace: true });
      return;
    }
    const sessionId = decodeURIComponent(m[1]);
    (async () => {
      try {
        const { data } = await api.post("/auth/session", { session_id: sessionId });
        await refresh();
        if (data?.is_admin) {
          navigate("/admin", { replace: true, state: { user: data } });
        } else {
          navigate("/", { replace: true });
        }
      } catch (e) {
        navigate("/login", { replace: true, state: { error: "Не вдалося авторизуватися" } });
      }
    })();
  }, [location, navigate, refresh]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg text-brand-ink">
      <div className="text-center" data-testid="auth-callback-loading">
        <div className="font-serif text-3xl text-brand-gold">Авторизація…</div>
        <div className="mt-2 text-sm text-brand-ink2 tracking-wider">Будь ласка, зачекайте</div>
      </div>
    </div>
  );
}
