import { Eye, Heart, Play, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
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

export function ProductCard({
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
      className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-[#ECE2E6] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(36,27,30,0.08)] hover:border-[#DFCBD2]"
    >
      {/* Tall editorial portrait frame */}
      <div className="relative aspect-[4/5] bg-[#F6EFF1] overflow-hidden">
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
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
          />

          {/* Muted inline video preview on desktop hover for uploaded/direct MP4/WebM */}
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
            className="absolute inset-0 bg-gradient-to-t from-[#1E1518]/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          />
        </button>

        {/* Quiet video indicator when product has a showcase video */}
        {hasVideo && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Assistir vídeo de ${product.name}`}
            className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#1E1518]/80 text-white text-[11px] font-medium backdrop-blur-md hover:bg-[#B83B66] transition-colors cursor-pointer"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>Vídeo</span>
          </button>
        )}

        {/* Quiet luxury wishlist toggle */}
        <button
          type="button"
          onClick={() => onToggleFavorite(product.id)}
          aria-label={isFavorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-300 cursor-pointer ${
            isFavorite
              ? 'bg-[#B83B66] text-white shadow-sm'
              : 'bg-white/85 text-[#241B1E] hover:bg-white hover:text-[#B83B66]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        {/* Floating desktop quick-action bar on hover */}
        <div className="hidden md:flex items-center gap-2 absolute inset-x-3.5 bottom-3.5 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]">
          <button
            type="button"
            onClick={() => onQuickAdd(product)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-medium text-white bg-[#241B1E]/95 hover:bg-[#B83B66] backdrop-blur-sm rounded-full transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Adicionar</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Visualizar ${product.name}`}
            className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#241B1E] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Uniform editorial product metadata */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] tracking-[0.06em] uppercase text-[#7D6C72]">
            {catLabel}
            {product.badge ? ` · ${product.badge}` : ''}
          </p>
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="text-left font-medium text-[15px] text-[#241B1E] hover:text-[#B83B66] transition-colors leading-snug line-clamp-2 cursor-pointer"
          >
            {product.name}
          </button>
        </div>

        <div className="flex items-end justify-between gap-3 pt-3 border-t border-[#F4ECEF]">
          <div>
            <p className="text-[16px] font-semibold text-[#241B1E] tabular-nums">
              {formatBRL(product.priceRetail)}
            </p>
            <p className="text-[11px] text-[#6E5F64] tabular-nums mt-0.5">
              Atacado {formatBRL(product.priceWholesale)} ({product.minWholesaleQty}+ un.)
            </p>
          </div>

          <button
            type="button"
            onClick={() => onQuickAdd(product)}
            className="md:hidden inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#B83B66] rounded-full hover:bg-[#9C2F55] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Adicionar</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="hidden md:inline-flex items-center text-xs font-medium text-[#6E5F64] hover:text-[#B83B66] transition-colors whitespace-nowrap shrink-0 cursor-pointer nav-link-underline"
          >
            Detalhes
          </button>
        </div>
      </div>
    </article>
  );
}
