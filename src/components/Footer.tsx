import { useCatalog } from '../context/CatalogContext';

export function Footer() {
  const { navigate } = useCatalog();

  const go = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <footer className="bg-[#EDE5D8] border-t border-[#DED1BF] text-[#383A34] mt-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-[#DED1BF]">
          <div>
            <a
              href="/"
              onClick={go('/')}
              className="font-serif text-xl font-semibold tracking-[0.04em] text-[#383A34] inline-block mb-2"
            >
              CASA EN ORDEN
            </a>
            <p className="text-xs uppercase tracking-[0.14em] text-[#9A8066] mb-3">
              Ideas que transforman tu hogar
            </p>
            <p className="text-sm text-[#383A34]/80 leading-relaxed">
              Plataforma editorial de recomendaciones y curaduría de productos prácticos, funcionales y accesibles para hogares en Colombia.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-base font-semibold text-[#383A34] mb-3">Espacios</h2>
            <ul className="space-y-2 text-sm text-[#383A34]/80">
              <li><a href="/organizacion" onClick={go('/organizacion')} className="hover:text-[#687565]">Organización</a></li>
              <li><a href="/cocina" onClick={go('/cocina')} className="hover:text-[#687565]">Cocina</a></li>
              <li><a href="/decoracion" onClick={go('/decoracion')} className="hover:text-[#687565]">Decoración</a></li>
              <li><a href="/dormitorio" onClick={go('/dormitorio')} className="hover:text-[#687565]">Dormitorio</a></li>
              <li><a href="/bano" onClick={go('/bano')} className="hover:text-[#687565]">Baño</a></li>
              <li><a href="/limpieza" onClick={go('/limpieza')} className="hover:text-[#687565]">Limpieza</a></li>
              <li><a href="/iluminacion" onClick={go('/iluminacion')} className="hover:text-[#687565]">Iluminación</a></li>
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-base font-semibold text-[#383A34] mb-3">Descubre y conecta</h2>
            <ul className="space-y-2 text-sm text-[#383A34]/80">
              <li><a href="/ofertas" onClick={go('/ofertas')} className="hover:text-[#687565]">Ofertas verificadas</a></li>
              <li><a href="/blog" onClick={go('/blog')} className="hover:text-[#687565]">Blog e inspiración</a></li>
              <li><a href="/favoritos" onClick={go('/favoritos')} className="hover:text-[#687565]">Mis favoritos</a></li>
              <li><a href="/nosotros" onClick={go('/nosotros')} className="hover:text-[#687565]">Nosotros</a></li>
              <li><a href="/contacto" onClick={go('/contacto')} className="hover:text-[#687565]">Contacto</a></li>
            </ul>
            <div className="mt-4 pt-3 border-t border-[#DED1BF] text-xs text-[#383A34]/75 space-y-1">
              <p>Colombia · Moneda de referencia: COP</p>
              <p>contacto@casaenorden.co</p>
              <p>Comunidad: @casaenorden.co</p>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-base font-semibold text-[#383A34] mb-3">Transparencia y legal</h2>
            <ul className="space-y-2 text-sm text-[#383A34]/80">
              <li><a href="/aviso-afiliados" onClick={go('/aviso-afiliados')} className="hover:text-[#687565]">Aviso de afiliados</a></li>
              <li><a href="/privacidad" onClick={go('/privacidad')} className="hover:text-[#687565]">Política de privacidad</a></li>
              <li><a href="/cookies" onClick={go('/cookies')} className="hover:text-[#687565]">Política de cookies</a></li>
              <li><a href="/terminos" onClick={go('/terminos')} className="hover:text-[#687565]">Términos y condiciones</a></li>
              <li><a href="/admin" onClick={go('/admin')} className="hover:text-[#687565] text-[#9A8066]">Panel administrativo</a></li>
            </ul>
            <p className="mt-4 text-xs text-[#383A34]/70 leading-relaxed">
              CASA EN ORDEN no vende productos directamente ni procesa pagos. Las compras se realizan en tiendas externas.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#383A34]/70">
          <p>© {new Date().getFullYear()} CASA EN ORDEN. Todos los derechos reservados.</p>
          <p>Participamos en programas de afiliados compatibles como Mercado Libre Afiliados y Hotmart.</p>
        </div>
      </div>
    </footer>
  );
}
