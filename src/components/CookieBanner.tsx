import { useEffect, useState } from 'react';
import { useCatalog } from '../context/CatalogContext';

const COOKIE_KEY = 'casa_en_orden_cookies_v1';

export function CookieBanner() {
  const { navigate } = useCatalog();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_KEY);
      if (!saved) {
        const timer = window.setTimeout(() => setVisible(true), 1200);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  if (!visible) return null;

  const saveChoice = (choice: 'accepted' | 'essential') => {
    try {
      localStorage.setItem(COOKIE_KEY, choice);
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="Aviso de cookies"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-30 bg-white border border-[#DED1BF] rounded-xl p-4 shadow-sm"
    >
      <p className="text-xs text-[#383A34]/85 leading-relaxed mb-3">
        Usamos cookies esenciales y analítica básica para recordar tus favoritos y mejorar nuestras recomendaciones. Consulta la{' '}
        <button
          type="button"
          onClick={() => navigate('/cookies')}
          className="underline text-[#687565] hover:text-[#383A34] cursor-pointer"
        >
          Política de cookies
        </button>
        .
      </p>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => saveChoice('essential')}
          className="px-3 py-1.5 text-xs font-medium text-[#383A34] border border-[#DED1BF] rounded-lg hover:border-[#9A8066] cursor-pointer"
        >
          Solo esenciales
        </button>
        <button
          type="button"
          onClick={() => saveChoice('accepted')}
          className="px-3.5 py-1.5 text-xs font-medium bg-[#687565] text-white rounded-lg hover:bg-[#576354] cursor-pointer"
        >
          Aceptar
        </button>
      </div>
    </div>
  );
}
