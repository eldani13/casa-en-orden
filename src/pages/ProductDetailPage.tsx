import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Check, ChevronRight, Heart, Info, Share2 } from 'lucide-react';
import { MediaFrame } from '../components/MediaFrame';
import { ProductCard } from '../components/ProductCard';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppShareUrl, formatCOP, isSafeHttpUrl } from '../lib/utils';

export function ProductDetailPage({ slug }: { slug: string }) {
  const {
    navigate,
    updateSEO,
    products,
    favoriteIds,
    toggleFavorite,
    trackProductClick,
  } = useCatalog();

  const product = useMemo(
    () => products.find((p) => p.slug === slug && p.status !== 'draft'),
    [products, slug]
  );

  const gallery = useMemo(() => {
    if (!product) return [];
    const items = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
    return Array.from(new Set(items));
  }, [product]);

  const [selectedImage, setSelectedImage] = useState<string>('');

  useEffect(() => {
    if (gallery.length > 0) {
      setSelectedImage(gallery[0]);
    }
  }, [gallery]);

  useEffect(() => {
    if (product) {
      updateSEO({
        title: `${product.name} | CASA EN ORDEN`,
        description: product.shortDescription,
        type: 'product',
      });
    } else {
      updateSEO({
        title: 'Producto no encontrado | CASA EN ORDEN',
        description: 'Explora recomendaciones funcionales y bonitas para tu hogar en Colombia.',
      });
    }
  }, [product, updateSEO]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter(
      (p) => p.id !== product.id && p.status !== 'draft' && p.categorySlug === product.categorySlug
    );
    const others = products.filter(
      (p) => p.id !== product.id && p.status !== 'draft' && p.categorySlug !== product.categorySlug
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="bg-white border border-[#DED1BF] rounded-2xl p-10 max-w-lg mx-auto">
          <h1 className="font-serif text-2xl font-semibold text-[#383A34] mb-3">
            No encontramos este producto
          </h1>
          <p className="text-sm text-[#383A34]/75 mb-6">
            Es posible que haya sido actualizado o retirado del catálogo. Te invitamos a seguir explorando nuestras categorías.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-6 py-2.5 bg-[#687565] text-white text-xs font-medium rounded-lg hover:bg-[#576354] cursor-pointer"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  const isFav = favoriteIds.includes(product.id);
  const hasVerifiedUrl = isSafeHttpUrl(product.affiliateUrl);
  const currentUrl = `${window.location.origin}/producto/${product.slug}`;
  const whatsappUrl = buildWhatsAppShareUrl(product.name, currentUrl);

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    category: product.categoryName,
    ...(typeof product.price === 'number'
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: product.currency,
            price: product.price,
            seller: { '@type': 'Organization', name: product.store },
          },
        }
      : {}),
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData).replace(/</g, '\\u003c') }}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#9A8066] mb-6">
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
        <a
          href={`/${product.categorySlug}`}
          onClick={(e) => {
            e.preventDefault();
            navigate(`/${product.categorySlug}`);
          }}
          className="hover:text-[#383A34]"
        >
          {product.categoryName}
        </a>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#383A34] font-medium truncate max-w-[260px] sm:max-w-none">
          {product.name}
        </span>
      </nav>

      {/* Ficha principal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Galería */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
          <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[#DED1BF] bg-white">
            <MediaFrame
              src={selectedImage || product.image}
              alt={product.name}
              priority
              className="w-full h-full object-cover"
            />
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  aria-label={`Ver fotografía ${idx + 1} de ${product.name}`}
                  className={`aspect-[4/3] rounded-xl overflow-hidden border transition-colors cursor-pointer ${
                    selectedImage === imgUrl
                      ? 'border-[#687565] ring-2 ring-[#687565]/30'
                      : 'border-[#DED1BF] hover:border-[#9A8066]'
                  }`}
                >
                  <MediaFrame
                    src={imgUrl}
                    alt={`${product.name} vista ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Información y enlace de afiliado */}
        <div className="lg:col-span-6 bg-white border border-[#DED1BF] rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#9A8066] mb-2">
              <span>{product.categoryName}</span>
              <span aria-hidden="true">·</span>
              <span>{product.isDemo ? 'Producto demostrativo de prueba' : product.recommendationTag}</span>
              <span aria-hidden="true">·</span>
              <span>Tienda: {product.store}</span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#383A34] leading-tight mb-3">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-baseline gap-3 pt-1">
              <span className="text-xl sm:text-2xl font-semibold text-[#383A34] tabular-nums">
                {formatCOP(product.price)}
              </span>
              {typeof product.previousPrice === 'number' &&
                typeof product.price === 'number' &&
                product.previousPrice > product.price && (
                  <span className="text-sm text-[#9A8066] line-through tabular-nums">
                    {formatCOP(product.previousPrice)}
                  </span>
                )}
              {product.isOffer && product.offerValidUntil && (
                <span className="text-xs text-[#687565] font-medium">
                  Vigencia hasta: {product.offerValidUntil}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#383A34]/85 leading-relaxed">
            {product.description}
          </p>

          {/* Beneficios */}
          {product.benefits.length > 0 && (
            <div className="pt-4 border-t border-[#DED1BF]/70">
              <h2 className="font-serif text-lg font-medium text-[#383A34] mb-3">Beneficios</h2>
              <ul className="space-y-2">
                {product.benefits.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#383A34]/85">
                    <Check className="w-4 h-4 text-[#687565] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Características */}
          {product.features.length > 0 && (
            <div className="pt-4 border-t border-[#DED1BF]/70">
              <h2 className="font-serif text-lg font-medium text-[#383A34] mb-3">Características</h2>
              <ul className="space-y-1.5 text-sm text-[#383A34]/80 list-disc pl-5">
                {product.features.map((feat, i) => (
                  <li key={i}>{feat}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Botones de acción */}
          <div className="pt-4 border-t border-[#DED1BF]/70 space-y-3">
            {hasVerifiedUrl ? (
              <a
                href={product.affiliateUrl}
                target="_blank"
                rel="sponsored nofollow noopener"
                onClick={() => trackProductClick(product, `/producto/${product.slug}`)}
                className="w-full py-3.5 px-6 bg-[#687565] text-white text-sm font-medium tracking-wide rounded-lg hover:bg-[#576354] transition-colors flex items-center justify-center gap-2"
              >
                <span>VER EN {product.store.toUpperCase()}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            ) : (
              <div className="p-4 rounded-xl bg-[#F5F0E8] border border-[#DED1BF] text-xs sm:text-sm text-[#383A34]/85">
                <p className="font-semibold text-[#383A34] mb-1">
                  Enlace de afiliado pendiente (contenido de prueba)
                </p>
                <p className="leading-relaxed">
                  Este es un producto demostrativo. No incluimos enlaces de compra falsos ni precios simulados; puedes asignar la URL de afiliado real de Mercado Libre, Hotmart o tienda aliada desde el panel administrativo.
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => toggleFavorite(product.id)}
                className={`py-2.5 px-4 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isFav
                    ? 'bg-[#687565]/10 border-[#687565] text-[#687565]'
                    : 'bg-white border-[#DED1BF] text-[#383A34] hover:border-[#9A8066]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-[#687565]' : ''}`} />
                <span>{isFav ? 'Guardado en favoritos' : 'Guardar en favoritos'}</span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-4 rounded-lg border border-[#DED1BF] bg-white text-xs font-medium text-[#383A34] hover:border-[#687565] flex items-center justify-center gap-2 transition-colors"
              >
                <Share2 className="w-4 h-4 text-[#687565]" />
                <span>Compartir por WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Aviso de enlace afiliado */}
          <div className="p-4 rounded-xl bg-[#F5F0E8]/80 border border-[#DED1BF] flex items-start gap-3 text-xs text-[#383A34]/80 leading-relaxed">
            <Info className="w-4 h-4 text-[#9A8066] shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#383A34]">Aviso de transparencia:</span> CASA EN ORDEN es una plataforma de recomendaciones. Si decides comprar a través de determinados enlaces hacia tiendas externas, podríamos recibir una comisión por afiliación sin costo adicional para ti.{' '}
              <button
                type="button"
                onClick={() => navigate('/aviso-afiliados')}
                className="underline text-[#687565] hover:text-[#383A34] cursor-pointer"
              >
                Leer aviso completo
              </button>
              .
            </div>
          </div>
        </div>
      </div>

      {/* Productos relacionados */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#DED1BF]">
          <h2 className="font-serif text-2xl font-semibold text-[#383A34] mb-6">
            Productos relacionados
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                sourcePage={`/producto/${product.slug}`}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
