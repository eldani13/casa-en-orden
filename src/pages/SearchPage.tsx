import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useCatalog } from '../context/CatalogContext';
import type { CategorySlug } from '../types/catalog';

export function SearchPage() {
  const { navigate, updateSEO, products, articles, categories, searchQuery, setSearchQuery } =
    useCatalog();
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategorySlug>('all');

  useEffect(() => {
    updateSEO({
      title: searchQuery ? `Buscar: ${searchQuery} | CASA EN ORDEN` : 'Buscador | CASA EN ORDEN',
      description:
        'Encuentra productos de organización, cocina, decoración, dormitorio, baño y artículos prácticos para tu hogar.',
    });
  }, [searchQuery, updateSEO]);

  const normalized = searchQuery.trim().toLowerCase();

  const matchingProducts = useMemo(() => {
    return products
      .filter((p) => p.status !== 'draft')
      .filter((p) => (categoryFilter === 'all' ? true : p.categorySlug === categoryFilter))
      .filter((p) => {
        if (!normalized) return true;
        return (
          p.name.toLowerCase().includes(normalized) ||
          p.shortDescription.toLowerCase().includes(normalized) ||
          p.description.toLowerCase().includes(normalized) ||
          p.categoryName.toLowerCase().includes(normalized) ||
          p.store.toLowerCase().includes(normalized)
        );
      });
  }, [products, categoryFilter, normalized]);

  const matchingArticles = useMemo(() => {
    if (!normalized) return [];
    return articles
      .filter((a) => a.status === 'published')
      .filter(
        (a) =>
          a.title.toLowerCase().includes(normalized) ||
          a.excerpt.toLowerCase().includes(normalized) ||
          a.categoryTag.toLowerCase().includes(normalized)
      );
  }, [articles, normalized]);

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
        <span className="text-[#383A34] font-medium">Buscador</span>
      </nav>

      <div className="bg-white border border-[#DED1BF] rounded-2xl p-6 sm:p-8 mb-8">
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#383A34] mb-4">
          Buscar en CASA EN ORDEN
        </h1>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#9A8066] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ej: frascos, bambú, cocina, baño, iluminación..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F5F0E8]/60 border border-[#DED1BF] rounded-lg text-[#383A34] focus:outline-none focus:border-[#687565]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'all' | CategorySlug)}
            className="px-3.5 py-2.5 text-sm bg-white border border-[#DED1BF] rounded-lg text-[#383A34] focus:outline-none focus:border-[#687565]"
          >
            <option value="all">Todas las categorías</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <section className="mb-12">
        <div className="flex items-baseline justify-between mb-5">
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#383A34]">
            Productos ({matchingProducts.length})
          </h2>
        </div>

        {matchingProducts.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {matchingProducts.map((product) => (
              <ProductCard key={product.id} product={product} sourcePage="/buscar" />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#DED1BF] rounded-xl p-8 text-center">
            <p className="text-sm text-[#383A34]/75">
              No encontramos productos que coincidan con "{searchQuery}". Intenta con otra palabra clave o cambia la categoría.
            </p>
          </div>
        )}
      </section>

      {matchingArticles.length > 0 && (
        <section className="pt-8 border-t border-[#DED1BF]">
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#383A34] mb-5">
            Artículos relacionados ({matchingArticles.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchingArticles.map((art) => (
              <a
                key={art.id}
                href={`/blog/${art.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/blog/${art.slug}`);
                }}
                className="bg-white border border-[#DED1BF] rounded-xl p-5 hover:border-[#687565] transition-colors"
              >
                <p className="text-xs text-[#9A8066] mb-1">{art.categoryTag}</p>
                <h3 className="font-serif text-lg font-medium text-[#383A34] mb-1.5">{art.title}</h3>
                <p className="text-xs text-[#383A34]/75 line-clamp-2">{art.excerpt}</p>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
