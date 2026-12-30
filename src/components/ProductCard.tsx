import { Eye, Heart, Play, ShoppingBag } from 'lucide-react';
import { memo, useState } from 'react';
import { formatBRL, getVideoEmbedInfo } from '../lib/format.ts';
import { DEFAULT_CATEGORIES, type Product, type StoreCategory } from '../types.ts';

interface ProductCardProps {
  product: Product;
  categories?: StoreCategory[];
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onQuickView: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard = memo(function ProductCard({
  product,
  categories = DEFAULT_CATEGORIES,
  isFavorite,
  onToggleFavorite,
  onQuickView,
  onQuickAdd,
}: ProductCardProps) {
  const [hovering, setHovering] = useState(false);
  const catLabel =
    categories.find((c) => c.id === product.category)?.label || product.category || 'Coleção';
  const videoInfo = getVideoEmbedInfo(product.videoUrl);
  const hasVideo = videoInfo.kind !== 'none';

  return (
    <article
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className="group flex flex-col bg-transparent transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5"
    >
      {/* Sharp architectural gallery portrait frame */}
      <div className="relative aspect-[3/4] bg-[#F2ECE6] overflow-hidden border border-[#E6DDD4]/70">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="block w-full h-full cursor-pointer text-left"
          aria-label={`Ver detalhes de ${product.name}`}
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
          />

          {/* Muted inline video preview on desktop hover */}
          {hovering && videoInfo.kind === 'direct' && (
            <video
              src={videoInfo.src}
              muted
              loop
              autoPlay
              playsInline
              className="absolute inset-0 w-full h-full object-cover animate-fade-in"
            />
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#120D10]/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          />
        </button>

        {/* Quiet unboxed video trigger */}
        {hasVideo && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Assistir vídeo de ${product.name}`}
            className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#120D10]/82 text-[#FAF7F4] text-[11px] tracking-[0.06em] uppercase backdrop-blur-sm hover:bg-[#7A1F3D] transition-colors cursor-pointer"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>Vídeo</span>
          </button>
        )}

        {/* Discreet wishlist button */}
        <button
          type="button"
          onClick={() => onToggleFavorite(product.id)}
          aria-label={isFavorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          className={`absolute top-3 right-3 w-9 h-9 flex items-center justify-center backdrop-blur-sm transition-colors duration-200 cursor-pointer ${
            isFavorite
              ? 'bg-[#7A1F3D] text-[#FAF7F4]'
              : 'bg-[#FAF7F4]/85 text-[#161114] hover:bg-[#120D10] hover:text-[#FAF7F4]'
          }`}
        >
          <Heart className={`w-4 h-4 stroke-[1.6] ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        {/* Desktop slide-up quick-buy bar */}
        <div className="hidden md:flex items-center absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)]">
          <button
            type="button"
            onClick={() => onQuickAdd(product)}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-4 text-[11px] font-medium tracking-[0.1em] uppercase text-[#FAF7F4] bg-[#120D10]/94 hover:bg-[#7A1F3D] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5 stroke-[1.6]" />
            <span>Adicionar à sacola</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Visualizar ${product.name}`}
            className="w-12 py-3.5 bg-[#FAF7F4] hover:bg-[#E7CBA0] text-[#120D10] flex items-center justify-center border-l border-[#E3DAD1] transition-colors cursor-pointer shrink-0"
          >
            <Eye className="w-4 h-4 stroke-[1.6]" />
          </button>
        </div>
      </div>

      {/* Minimalist couture product caption */}
      <div className="pt-4 pb-2 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] tracking-[0.06em] text-[#7A6B6E]">
            {catLabel}
            {product.badge ? ` · ${product.badge}` : ''}
          </p>
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="text-left font-display text-[21px] font-medium text-[#161114] hover:text-[#7A1F3D] transition-colors leading-[1.2] line-clamp-2 cursor-pointer"
          >
            {product.name}
          </button>
        </div>

        <div className="flex items-end justify-between gap-3 pt-3 border-t border-[#E6DDD4]">
          <div>
            <p className="text-[15px] font-semibold text-[#161114] tabular-nums">
              {formatBRL(product.priceRetail)}
            </p>
            <p className="text-[11px] text-[#75686B] tabular-nums mt-0.5">
              Atacado {formatBRL(product.priceWholesale)} ({product.minWholesaleQty}+ un.)
            </p>
          </div>

          <button
            type="button"
            onClick={() => onQuickAdd(product)}
            className="md:hidden touch-manipulation inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-medium tracking-[0.06em] uppercase text-[#FAF7F4] bg-[#120D10] hover:bg-[#7A1F3D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Adicionar</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="hidden md:inline-flex items-center text-[12px] tracking-[0.04em] text-[#685D60] hover:text-[#7A1F3D] transition-colors whitespace-nowrap shrink-0 cursor-pointer nav-link-underline"
          >
            Ver peça
          </button>
        </div>
      </div>
    </article>
  );
});
