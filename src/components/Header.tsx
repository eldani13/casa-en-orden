import { useEffect, useState } from 'react';
import { Heart, Menu, Search, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';

const NAV_LINKS = [
  { label: 'Inicio', path: '/' },
  { label: 'Organización', path: '/organizacion' },
  { label: 'Cocina', path: '/cocina' },
  { label: 'Decoración', path: '/decoracion' },
  { label: 'Dormitorio', path: '/dormitorio' },
  { label: 'Baño', path: '/bano' },
  { label: 'Ofertas', path: '/ofertas' },
  { label: 'Blog', path: '/blog' },
];

export function Header() {
  const { currentPath, navigate, favoriteIds, searchQuery, setSearchQuery } = useCatalog();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState(searchQuery);

  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPath]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(localQuery.trim());
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate('/buscar');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F5F0E8]/95 backdrop-blur-sm border-b border-[#DED1BF]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="font-serif text-lg sm:text-xl font-semibold tracking-[0.04em] text-[#383A34] whitespace-nowrap shrink-0"
        >
          CASA EN ORDEN
        </a>

        <nav
          aria-label="Navegación principal"
          className="hidden xl:flex items-center gap-6 text-[13px] font-medium text-[#383A34]/85"
        >
          {NAV_LINKS.map((item) => {
            const isActive = currentPath === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  isActive
                    ? 'text-[#383A34] border-[#687565]'
                    : 'border-transparent hover:text-[#383A34] hover:border-[#9A8066]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Abrir buscador"
            aria-expanded={searchOpen}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#383A34] border border-[#DED1BF] bg-white rounded-lg hover:border-[#687565] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[#687565]" />
            <span className="hidden sm:inline">Buscar</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/favoritos')}
            aria-label={`Favoritos (${favoriteIds.length})`}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#383A34] border border-[#DED1BF] bg-white rounded-lg hover:border-[#687565] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 ${favoriteIds.length > 0 ? 'fill-[#687565] text-[#687565]' : 'text-[#9A8066]'}`}
            />
            <span className="tabular-nums">{favoriteIds.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DED1BF] bg-white text-[#383A34] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#DED1BF] bg-white">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3"
          >
            <Search className="w-4 h-4 text-[#9A8066] shrink-0" />
            <input
              type="search"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Busca organizadores, cocina, baño, decoración o artículos..."
              className="flex-1 bg-transparent text-sm text-[#383A34] placeholder:text-[#9A8066]/75 focus:outline-none py-1.5"
              autoFocus
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#687565] text-white text-xs font-medium rounded-lg hover:bg-[#576354] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Buscar
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Cerrar buscador"
              className="p-2 text-[#383A34]/70 hover:text-[#383A34] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {mobileMenuOpen && (
        <nav
          aria-label="Menú móvil"
          className="xl:hidden border-t border-[#DED1BF] bg-[#F5F0E8] px-4 sm:px-6 py-4 max-h-[75vh] overflow-y-auto"
        >
          <div className="grid grid-cols-2 gap-2 mb-4">
            {NAV_LINKS.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.path);
                  }}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                    isActive
                      ? 'bg-[#687565] text-white border-[#687565]'
                      : 'bg-white text-[#383A34] border-[#DED1BF]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
          <div className="pt-3 border-t border-[#DED1BF] flex flex-wrap items-center justify-between gap-3 text-xs text-[#383A34]/80">
            <button
              type="button"
              onClick={() => navigate('/favoritos')}
              className="inline-flex items-center gap-1.5 font-medium text-[#383A34] cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 text-[#687565]" />
              Mis favoritos ({favoriteIds.length})
            </button>
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => navigate('/limpieza')} className="hover:underline cursor-pointer">
                Limpieza
              </button>
              <button type="button" onClick={() => navigate('/iluminacion')} className="hover:underline cursor-pointer">
                Iluminación
              </button>
              <button type="button" onClick={() => navigate('/contacto')} className="hover:underline cursor-pointer">
                Contacto
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
