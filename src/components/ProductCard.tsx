import { Heart, ArrowUpRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { formatCOP, isSafeHttpUrl } from '../lib/utils';
import type { Product } from '../types/catalog';
import { MediaFrame } from './MediaFrame';

interface ProductCardProps {
  product: Product;
  sourcePage?: string;
}

export function ProductCard({ product, sourcePage = '/' }: ProductCardProps) {
  const { navigate, favoriteIds, toggleFavorite, trackProductClick } = useCatalog();
  const isFav = favoriteIds.includes(product.id);
  const hasVerifiedUrl = isSafeHttpUrl(product.affiliateUrl);

  const handleOpenDetail = () => {
    navigate(`/producto/${product.slug}`);
  };

  const handleAffiliateClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    trackProductClick(product, sourcePage);
    if (!hasVerifiedUrl) {
      navigate(`/producto/${product.slug}`);
    }
  };

  return (
    <article className="group bg-white border border-[#DED1BF]/90 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F0E8]">
        <button
          type="button"
          onClick={handleOpenDetail}
          className="block w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#687565]"
          aria-label={`Ver detalles de ${product.name}`}
        >
          <MediaFrame
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
          aria-label={isFav ? `Quitar ${product.name} de favoritos` : `Guardar ${product.name} en favoritos`}
          aria-pressed={isFav}
          className="absolute top-2.5 right-2.5 w-10 h-10 rounded-lg bg-white/95 border border-[#DED1BF] flex items-center justify-center text-[#383A34] hover:border-[#687565] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${isFav ? 'fill-[#687565] text-[#687565]' : 'text-[#383A34]/75'}`}
            strokeWidth={1.75}
          />
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-xs text-[#9A8066] mb-1.5">
          <span className="truncate">{product.categoryName}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{product.isDemo ? 'Demo de prueba' : product.recommendationTag}</span>
        </div>

        <h3 className="font-serif text-base sm:text-[17px] font-medium text-[#383A34] leading-snug mb-1.5 line-clamp-2">
          <button
            type="button"
            onClick={handleOpenDetail}
            className="text-left hover:text-[#687565] transition-colors cursor-pointer"
          >
            {product.name}
          </button>
        </h3>

        <p className="text-xs sm:text-sm text-[#383A34]/75 leading-relaxed mb-4 line-clamp-2">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-3 border-t border-[#DED1BF]/60 flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-semibold text-[#383A34] tabular-nums">
              {formatCOP(product.price)}
            </span>
            {typeof product.previousPrice === 'number' &&
              typeof product.price === 'number' &&
              product.previousPrice > product.price && (
                <span className="text-xs text-[#9A8066] line-through tabular-nums">
                  {formatCOP(product.previousPrice)}
                </span>
              )}
          </div>

          {hasVerifiedUrl ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOpenDetail}
                className="flex-1 py-2.5 px-3 bg-[#687565] text-white text-xs font-medium tracking-wide rounded-lg hover:bg-[#576354] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                VER PRODUCTO
              </button>
              <a
                href={product.affiliateUrl}
                target="_blank"
                rel="sponsored nofollow noopener"
                onClick={() => trackProductClick(product, sourcePage)}
                aria-label={`Ir a tienda para ${product.name}`}
                className="p-2.5 border border-[#DED1BF] rounded-lg text-[#383A34] hover:border-[#687565] hover:text-[#687565] transition-colors shrink-0"
              >
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAffiliateClick}
              className="w-full py-2.5 px-4 bg-[#687565] text-white text-xs font-medium tracking-wide rounded-lg hover:bg-[#576354] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              VER PRODUCTO
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
