import { useEffect, useMemo } from 'react';
import { ChevronRight, Heart } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useCatalog } from '../context/CatalogContext';

export function FavoritesPage() {
  const { navigate, updateSEO, products, favoriteIds } = useCatalog();

  useEffect(() => {
    updateSEO({
      title: 'Mis favoritos | CASA EN ORDEN',
      description: 'Guarda y organiza tus productos recomendados favoritos para transformar tu hogar.',
    });
  }, [updateSEO]);

  const savedProducts = useMemo(
    () => products.filter((p) => p.status !== 'draft' && favoriteIds.includes(p.id)),
    [products, favoriteIds]
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#9A8066] mb-5">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="hover:text-[#383A34]"
        >
          Inicio
        </a>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#383A34] font-medium">Favoritos</span>
      </nav>

      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066] mb-1.5">Tu lista personal</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#383A34] mb-2">
          Productos favoritos
        </h1>
        <p className="text-sm text-[#383A34]/80">
          Conserva tus hallazgos para compararlos y consultarlos cuando estés listo para renovar tus espacios.
        </p>
      </div>

      {savedProducts.length > 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} sourcePage="/favoritos" />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#DED1BF] rounded-2xl p-10 text-center max-w-xl mx-auto">
          <Heart className="w-8 h-8 text-[#9A8066] mx-auto mb-3" strokeWidth={1.5} />
          <h2 className="font-serif text-xl font-medium text-[#383A34] mb-2">
            Todavía no has guardado favoritos
          </h2>
          <p className="text-sm text-[#383A34]/75 mb-6">
            Toca el ícono de corazón en cualquier producto para armar tu selección personalizada.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-6 py-2.5 bg-[#687565] text-white text-xs font-medium rounded-lg hover:bg-[#576354] cursor-pointer"
          >
            Explorar recomendaciones
          </button>
        </div>
      )}
    </div>
  );
}
