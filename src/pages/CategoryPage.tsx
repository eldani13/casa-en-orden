import { useEffect, useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { MediaFrame } from '../components/MediaFrame';
import { NewsletterSection } from '../components/NewsletterSection';
import { ProductCard } from '../components/ProductCard';
import { useCatalog } from '../context/CatalogContext';
import type { CategorySlug } from '../types/catalog';

interface CategoryPageProps {
  categorySlug?: CategorySlug;
  offersOnly?: boolean;
}

type SortOption = 'featured' | 'recent' | 'price-asc' | 'price-desc' | 'name-asc';

export function CategoryPage({ categorySlug, offersOnly = false }: CategoryPageProps) {
  const { navigate, updateSEO, categories, products } = useCatalog();
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [onlyVerifiedPrice, setOnlyVerifiedPrice] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const category = useMemo(
    () => categories.find((c) => c.slug === categorySlug),
    [categories, categorySlug]
  );

  useEffect(() => {
    setStoreFilter('all');
    setOnlyVerifiedPrice(false);
    setSortBy('featured');
  }, [categorySlug, offersOnly]);

  useEffect(() => {
    if (offersOnly) {
      updateSEO({
        title: 'Ofertas verificadas para el hogar | CASA EN ORDEN',
        description:
          'Promociones verificadas y vigentes en organización, cocina y decoración para hogares en Colombia.',
      });
    } else if (category) {
      updateSEO({
        title: category.seoTitle,
        description: category.seoDescription,
      });
    }
  }, [offersOnly, category, updateSEO]);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status !== 'draft'),
    [products]
  );

  const scopedProducts = useMemo(() => {
    if (offersOnly) {
      return activeProducts.filter((p) => p.isOffer);
    }
    return activeProducts.filter((p) => p.categorySlug === categorySlug);
  }, [activeProducts, categorySlug, offersOnly]);

  const availableStores = useMemo(() => {
    return Array.from(new Set(scopedProducts.map((p) => p.store).filter(Boolean)));
  }, [scopedProducts]);

  const filteredProducts = useMemo(() => {
    const base = scopedProducts.filter((p) => {
      if (storeFilter !== 'all' && p.store !== storeFilter) return false;
      if (onlyVerifiedPrice && typeof p.price !== 'number') return false;
      return true;
    });

    return [...base].sort((a, b) => {
      if (sortBy === 'featured') {
        return Number(b.isFeatured) - Number(a.isFeatured);
      }
      if (sortBy === 'recent') {
        return b.updatedAt.localeCompare(a.updatedAt);
      }
      if (sortBy === 'price-asc') {
        const pa = typeof a.price === 'number' ? a.price : Number.MAX_SAFE_INTEGER;
        const pb = typeof b.price === 'number' ? b.price : Number.MAX_SAFE_INTEGER;
        return pa - pb;
      }
      if (sortBy === 'price-desc') {
        const pa = typeof a.price === 'number' ? a.price : -1;
        const pb = typeof b.price === 'number' ? b.price : -1;
        return pb - pa;
      }
      return a.name.localeCompare(b.name, 'es');
    });
  }, [scopedProducts, storeFilter, onlyVerifiedPrice, sortBy]);

  const relatedProducts = useMemo(() => {
    return activeProducts
      .filter((p) => (offersOnly ? !p.isOffer : p.categorySlug !== categorySlug))
      .slice(0, 4);
  }, [activeProducts, categorySlug, offersOnly]);

  const bannerTitle = offersOnly ? 'Ofertas verificadas' : category?.name || 'Catálogo';
  const bannerDesc = offersOnly
    ? 'Promociones activas en tiendas aliadas con vigencia confirmada. No publicamos descuentos ficticios ni contadores artificiales.'
    : category?.description || 'Selección de productos funcionales para transformar tu hogar.';
  const bannerImage = offersOnly
    ? '/src/assets/images/hero_modern_kitchen_1797183994376.jpg'
    : category?.image || '/src/assets/images/cat_organizacion_1797183994143.jpg';

  return (
    <div>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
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
          <span className="text-[#383A34] font-medium">{bannerTitle}</span>
        </nav>

        {/* Banner Visual de Categoría */}
        <section className="bg-white border border-[#DED1BF] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch mb-10">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066] mb-2">
              {offersOnly ? 'Promociones activas' : 'Espacio del hogar'}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#383A34] mb-3">
              {bannerTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#383A34]/80 leading-relaxed max-w-xl">
              {bannerDesc}
            </p>
          </div>
          <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto lg:min-h-[260px] bg-[#EFE7DA]">
            <MediaFrame
              src={bannerImage}
              alt={bannerTitle}
              priority
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        {/* Barra de Filtros y Ordenamiento */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#DED1BF]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStoreFilter('all')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                storeFilter === 'all'
                  ? 'bg-[#687565] text-white border-[#687565]'
                  : 'bg-white text-[#383A34] border-[#DED1BF] hover:border-[#9A8066]'
              }`}
            >
              Todas las tiendas
            </button>
            {availableStores.map((store) => (
              <button
                key={store}
                type="button"
                onClick={() => setStoreFilter(store)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  storeFilter === store
                    ? 'bg-[#687565] text-white border-[#687565]'
                    : 'bg-white text-[#383A34] border-[#DED1BF] hover:border-[#9A8066]'
                }`}
              >
                {store}
              </button>
            ))}
            <label className="inline-flex items-center gap-2 px-3 py-2 text-xs text-[#383A34] bg-white border border-[#DED1BF] rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={onlyVerifiedPrice}
                onChange={(e) => setOnlyVerifiedPrice(e.target.checked)}
                className="accent-[#687565]"
              />
              <span>Solo con precio COP publicado</span>
            </label>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[#9A8066] tabular-nums whitespace-nowrap">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'resultado' : 'resultados'}
            </span>
            <label htmlFor="sort-select" className="sr-only">
              Ordenar productos
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2 text-xs font-medium bg-white border border-[#DED1BF] rounded-lg text-[#383A34] focus:outline-none focus:border-[#687565]"
            >
              <option value="featured">Ordenar: Destacados</option>
              <option value="recent">Más recientes</option>
              <option value="price-asc">Menor precio COP</option>
              <option value="price-desc">Mayor precio COP</option>
              <option value="name-asc">Nombre A–Z</option>
            </select>
          </div>
        </div>

        {/* Cuadrícula de Productos */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 mb-16">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                sourcePage={offersOnly ? '/ofertas' : `/${categorySlug}`}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#DED1BF] rounded-2xl p-10 text-center mb-16">
            <h2 className="font-serif text-xl font-medium text-[#383A34] mb-2">
              {offersOnly
                ? 'Aún no hay promociones vigentes publicadas'
                : 'No hay productos con esos filtros'}
            </h2>
            <p className="text-sm text-[#383A34]/75 max-w-md mx-auto mb-5">
              {offersOnly
                ? 'Cuando verifiquemos ofertas reales con vigencia confirmada en tiendas aliadas, aparecerán aquí.'
                : 'Prueba quitando los filtros activos o explora otras categorías del hogar.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setStoreFilter('all');
                setOnlyVerifiedPrice(false);
                if (offersOnly) navigate('/');
              }}
              className="px-5 py-2.5 bg-[#687565] text-white text-xs font-medium rounded-lg hover:bg-[#576354] cursor-pointer"
            >
              {offersOnly ? 'Volver al inicio' : 'Limpiar filtros'}
            </button>
          </div>
        )}

        {/* Productos relacionados */}
        {relatedProducts.length > 0 && (
          <section className="pt-10 border-t border-[#DED1BF]">
            <h2 className="font-serif text-2xl font-semibold text-[#383A34] mb-6">
              Productos relacionados
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {relatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  sourcePage={offersOnly ? '/ofertas' : `/${categorySlug}`}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <NewsletterSection source={offersOnly ? 'ofertas' : categorySlug || 'categoria'} />
    </div>
  );
}
