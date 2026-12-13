import { useEffect, useMemo } from 'react';
import { ArrowRight, Compass, Layers, ShieldCheck } from 'lucide-react';
import { MediaFrame } from '../components/MediaFrame';
import { NewsletterSection } from '../components/NewsletterSection';
import { ProductCard } from '../components/ProductCard';
import { useCatalog } from '../context/CatalogContext';
import { formatCOP, formatDateCO } from '../lib/utils';

export function HomePage() {
  const {
    navigate,
    updateSEO,
    categories,
    products,
    articles,
    clickCountsByProduct,
  } = useCatalog();

  useEffect(() => {
    updateSEO({
      title: 'CASA EN ORDEN — Ideas que transforman tu hogar',
      description:
        'Descubre productos prácticos, bonitos y funcionales para organizar, decorar y transformar cada rincón de tu hogar en Colombia.',
    });
  }, [updateSEO]);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status !== 'draft'),
    [products]
  );

  const featuredProducts = useMemo(() => {
    const featured = activeProducts.filter((p) => p.isFeatured);
    return (featured.length >= 4 ? featured : activeProducts).slice(0, 8);
  }, [activeProducts]);

  const publishedArticles = useMemo(
    () => articles.filter((a) => a.status === 'published').slice(0, 5),
    [articles]
  );

  const mostClickedProducts = useMemo(() => {
    return activeProducts
      .map((p) => ({ product: p, clicks: clickCountsByProduct[p.id] || 0 }))
      .filter((item) => item.clicks > 0)
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 4);
  }, [activeProducts, clickCountsByProduct]);

  const verifiedOffers = useMemo(
    () => activeProducts.filter((p) => p.isOffer),
    [activeProducts]
  );

  const scrollToFeatured = () => {
    const el = document.getElementById('productos-destacados');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/organizacion');
    }
  };

  return (
    <div>
      {/* A. Hero Principal */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12">
        <div className="relative rounded-2xl overflow-hidden border border-[#DED1BF] bg-[#383A34] min-h-[460px] sm:min-h-[540px] flex items-end">
          <MediaFrame
            src="/src/assets/images/hero_modern_kitchen_1797183994376.jpg"
            alt="Cocina moderna cálida y minimalista con isla de piedra travertino y madera clara"
            priority
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#242520]/90 via-[#242520]/45 to-transparent"
          />

          <div className="relative z-10 w-full p-6 sm:p-10 lg:p-14 max-w-3xl text-white">
            <p className="text-xs uppercase tracking-[0.2em] text-[#DED1BF] mb-3">
              Curaduría para el hogar en Colombia
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.1] tracking-tight mb-4">
              Haz de tu casa un lugar especial.
            </h1>
            <p className="text-sm sm:text-lg text-[#F5F0E8]/90 leading-relaxed mb-7 max-w-xl">
              Encuentra productos prácticos, bonitos y funcionales para transformar cada rincón de tu hogar.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={scrollToFeatured}
                className="px-6 py-3 bg-[#687565] text-white text-xs sm:text-sm font-medium tracking-wide rounded-lg hover:bg-[#576354] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                EXPLORAR PRODUCTOS
              </button>
              <button
                type="button"
                onClick={() => navigate('/blog')}
                className="px-6 py-3 bg-white/95 text-[#383A34] text-xs sm:text-sm font-medium tracking-wide rounded-lg hover:bg-[#F5F0E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                DESCUBRIR IDEAS
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* B. Beneficios */}
      <section aria-labelledby="beneficios-titulo" className="border-y border-[#DED1BF] bg-white/60 py-10 sm:py-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <h2 id="beneficios-titulo" className="sr-only">
            Por qué explorar con CASA EN ORDEN
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-[#F5F0E8] border border-[#DED1BF] flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5 text-[#687565]" strokeWidth={1.6} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-medium text-[#383A34] mb-1">Ideas útiles</h3>
                <p className="text-sm text-[#383A34]/75 leading-relaxed">
                  Guías pensadas para espacios reales, apartamentos compactos y rutinas cotidianas en Colombia.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-[#F5F0E8] border border-[#DED1BF] flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5 text-[#687565]" strokeWidth={1.6} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-medium text-[#383A34] mb-1">Productos seleccionados</h3>
                <p className="text-sm text-[#383A34]/75 leading-relaxed">
                  Curaduría enfocada en funcionalidad, estética serena y materiales fáciles de integrar en casa.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-[#F5F0E8] border border-[#DED1BF] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#687565]" strokeWidth={1.6} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-medium text-[#383A34] mb-1">Compras inteligentes</h3>
                <p className="text-sm text-[#383A34]/75 leading-relaxed">
                  Redirección directa y transparente a tiendas aliadas confiables, sin datos ni precios inventados.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. Explorar Categorías */}
      <section aria-labelledby="categorias-titulo" className="py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066] mb-1.5">Por ambiente</p>
              <h2 id="categorias-titulo" className="font-serif text-2xl sm:text-3xl font-semibold text-[#383A34]">
                Explorar categorías
              </h2>
            </div>
            <p className="text-sm text-[#383A34]/75 max-w-md">
              Recorre cada espacio de tu casa para descubrir soluciones prácticas y armoniosas.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
            {categories.map((cat) => (
              <a
                key={cat.id}
                href={`/${cat.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/${cat.slug}`);
                }}
                className="group bg-white border border-[#DED1BF] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE7DA]">
                  <MediaFrame
                    src={cat.image}
                    alt={`Categoría ${cat.name}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-3 flex items-center justify-between gap-2">
                  <span className="font-serif text-sm font-medium text-[#383A34] truncate">{cat.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#9A8066] group-hover:text-[#687565] shrink-0" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* D. Productos Destacados */}
      <section id="productos-destacados" aria-labelledby="destacados-titulo" className="py-12 sm:py-16 border-t border-[#DED1BF]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066] mb-1.5">Catálogo inicial</p>
              <h2 id="destacados-titulo" className="font-serif text-2xl sm:text-3xl font-semibold text-[#383A34]">
                Productos destacados
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#383A34]/75 max-w-lg">
              Incluye fichas demostrativas de prueba editables desde el panel administrativo. Los precios en COP y enlaces de compra solo se muestran cuando han sido verificados.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} sourcePage="/" />
            ))}
          </div>
        </div>
      </section>

      {/* E. Sección de Inspiración */}
      <section aria-labelledby="inspiracion-titulo" className="py-12 sm:py-16 border-t border-[#DED1BF] bg-white/50">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066] mb-1.5">Revista e ideas</p>
              <h2 id="inspiracion-titulo" className="font-serif text-2xl sm:text-3xl font-semibold text-[#383A34]">
                Pequeñas ideas, grandes cambios.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/blog')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#687565] hover:text-[#383A34] transition-colors cursor-pointer"
            >
              Ver todos los artículos
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedArticles.map((article, idx) => (
              <article
                key={article.id}
                className={`bg-white border border-[#DED1BF] rounded-xl overflow-hidden flex flex-col ${
                  idx === 0 ? 'md:col-span-2 lg:col-span-2 lg:grid lg:grid-cols-12' : ''
                }`}
              >
                <a
                  href={`/blog/${article.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/blog/${article.slug}`);
                  }}
                  className={`block overflow-hidden bg-[#EFE7DA] ${
                    idx === 0 ? 'lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:h-full' : 'aspect-[4/3]'
                  }`}
                >
                  <MediaFrame
                    src={article.image}
                    alt={article.altText}
                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                  />
                </a>
                <div className={`p-5 sm:p-6 flex flex-col justify-between ${idx === 0 ? 'lg:col-span-6' : 'flex-1'}`}>
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#9A8066] mb-2">
                      <span>{article.categoryTag}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readingTimeMinutes} min de lectura</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDateCO(article.publishedAt)}</span>
                    </div>
                    <h3 className="font-serif text-lg sm:text-xl font-medium text-[#383A34] leading-snug mb-2">
                      <a
                        href={`/blog/${article.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/blog/${article.slug}`);
                        }}
                        className="hover:text-[#687565] transition-colors"
                      >
                        {article.title}
                      </a>
                    </h3>
                    <p className="text-sm text-[#383A34]/75 leading-relaxed mb-4 line-clamp-3">
                      {article.excerpt}
                    </p>
                  </div>
                  <a
                    href={`/blog/${article.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/blog/${article.slug}`);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#687565] hover:text-[#383A34]"
                  >
                    Leer guía
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* F. Productos Más Consultados & G. Ofertas Destacadas */}
      <section className="py-12 sm:py-16 border-t border-[#DED1BF]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-white border border-[#DED1BF] rounded-2xl p-6 sm:p-8">
            <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066] mb-1.5">Actividad real</p>
            <h2 className="font-serif text-2xl font-semibold text-[#383A34] mb-3">
              Productos más consultados
            </h2>
            {mostClickedProducts.length > 0 ? (
              <div className="space-y-4 mt-5">
                {mostClickedProducts.map(({ product, clicks }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-4 pb-3 border-b border-[#DED1BF]/70 last:border-b-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/producto/${product.slug}`)}
                        className="font-serif text-base font-medium text-[#383A34] hover:text-[#687565] text-left truncate block w-full cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <p className="text-xs text-[#9A8066]">
                        {product.categoryName} · {formatCOP(product.price)}
                      </p>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-[#687565] shrink-0">
                      {clicks} {clicks === 1 ? 'clic' : 'clics'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#383A34]/75 leading-relaxed mt-2">
                Aún no hay clics registrados. Para mantener total transparencia, esta sección solo muestra datos reales cuando los visitantes consultan los enlaces de productos.
              </p>
            )}
          </div>

          <div className="lg:col-span-6 bg-white border border-[#DED1BF] rounded-2xl p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#9A8066] mb-1.5">Promociones verificadas</p>
                <h2 className="font-serif text-2xl font-semibold text-[#383A34]">
                  Ofertas destacadas
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/ofertas')}
                className="text-xs font-medium text-[#687565] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ver sección
              </button>
            </div>
            {verifiedOffers.length > 0 ? (
              <div className="space-y-4 mt-5">
                {verifiedOffers.slice(0, 3).map((offer) => (
                  <div
                    key={offer.id}
                    className="flex items-center justify-between gap-4 pb-3 border-b border-[#DED1BF]/70 last:border-b-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/producto/${offer.slug}`)}
                        className="font-serif text-base font-medium text-[#383A34] hover:text-[#687565] text-left truncate block w-full cursor-pointer"
                      >
                        {offer.name}
                      </button>
                      <p className="text-xs text-[#9A8066]">
                        {offer.store}
                        {offer.offerValidUntil ? ` · Vigencia: ${offer.offerValidUntil}` : ''}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-[#383A34] tabular-nums shrink-0">
                      {formatCOP(offer.price)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#383A34]/75 leading-relaxed mt-2">
                No hay promociones activas en este momento. Solo publicamos ofertas verificadas con vigencia confirmada desde nuestro panel administrativo, sin descuentos ficticios.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* H. Newsletter */}
      <NewsletterSection source="home" />
    </div>
  );
}
