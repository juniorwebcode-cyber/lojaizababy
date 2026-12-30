import { ExternalLink, Image as ImageIcon, Minus, Play, Plus, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatBRL, getVideoEmbedInfo } from '../lib/format.ts';
import { DEFAULT_CATEGORIES, type Product, type StoreCategory } from '../types.ts';

interface ProductModalProps {
  product: Product | null;
  categories?: StoreCategory[];
  onClose: () => void;
  onAddToBag: (payload: {
    product: Product;
    size: string;
    quantity: number;
    mode: 'varejo' | 'atacado';
    personalization?: string;
  }) => void;
}

export function ProductModal({
  product,
  categories = DEFAULT_CATEGORIES,
  onClose,
  onAddToBag,
}: ProductModalProps) {
  const [size, setSize] = useState('');
  const [mode, setMode] = useState<'varejo' | 'atacado'>('varejo');
  const [quantity, setQuantity] = useState(1);
  const [personalization, setPersonalization] = useState('');
  const [mediaTab, setMediaTab] = useState<'photo' | 'video'>('photo');

  useEffect(() => {
    if (!product) return;
    setSize(product.sizes[0] || 'Único');
    setMode('varejo');
    setQuantity(1);
    setPersonalization('');
    setMediaTab('photo');
  }, [product]);

  if (!product) return null;

  const videoInfo = getVideoEmbedInfo(product.videoUrl);
  const hasVideo = videoInfo.kind !== 'none';

  const categoryLabel =
    categories.find((c) => c.id === product.category)?.label || product.category || 'Coleção';
  const unitPrice = mode === 'atacado' ? product.priceWholesale : product.priceRetail;
  const subtotal = unitPrice * quantity;

  const handleModeChange = (nextMode: 'varejo' | 'atacado') => {
    setMode(nextMode);
    if (nextMode === 'atacado' && quantity < product.minWholesaleQty) {
      setQuantity(product.minWholesaleQty);
    } else if (nextMode === 'varejo' && quantity >= product.minWholesaleQty) {
      setQuantity(1);
    }
  };

  const handleSubmit = () => {
    onAddToBag({
      product,
      size: size || product.sizes[0] || 'Único',
      quantity,
      mode,
      personalization: personalization.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#241B1E]/55 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="relative bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 border border-[#EAE0E3] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes do produto"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 border border-[#EAE0E3] flex items-center justify-center text-[#241B1E] hover:bg-[#F6EFF1] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="bg-[#F6EFF1] aspect-square md:aspect-auto md:min-h-[460px] relative overflow-hidden flex items-center justify-center">
          {mediaTab === 'video' && hasVideo ? (
            videoInfo.kind === 'direct' ? (
              <video
                src={videoInfo.src}
                poster={product.imageUrl}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain bg-[#1E1518]"
              />
            ) : videoInfo.kind === 'youtube' ? (
              <iframe
                src={videoInfo.src}
                title={`Vídeo de ${product.name}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full min-h-[340px] border-0 bg-[#1E1518]"
              />
            ) : (
              <div className="p-8 text-center space-y-4">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-36 h-36 mx-auto rounded-xl object-cover border border-[#EAE0E3]"
                />
                <p className="text-sm text-[#6E5F64]">
                  Este vídeo está hospedado externamente.
                </p>
                <a
                  href={videoInfo.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#B83B66] rounded-full hover:bg-[#9C2F55]"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Abrir vídeo</span>
                </a>
              </div>
            )
          ) : (
            <img
              src={product.imageUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )}

          {/* Photo / Video switcher */}
          {hasVideo && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex p-1 bg-white/95 backdrop-blur-md border border-[#EAE0E3] rounded-full shadow-md gap-1">
              <button
                type="button"
                onClick={() => setMediaTab('photo')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                  mediaTab === 'photo'
                    ? 'bg-[#241B1E] text-white'
                    : 'text-[#6E5F64] hover:text-[#241B1E]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Foto</span>
              </button>
              <button
                type="button"
                onClick={() => setMediaTab('video')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                  mediaTab === 'video'
                    ? 'bg-[#B83B66] text-white'
                    : 'text-[#6E5F64] hover:text-[#241B1E]'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Vídeo</span>
              </button>
            </div>
          )}
        </div>

        <div className="p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <p className="text-xs text-[#6E5F64] mb-1.5">
                {categoryLabel}
                {product.badge ? ` · ${product.badge}` : ''}
                {product.stock > 0 ? ` · ${product.stock} em estoque` : ' · Sob encomenda'}
              </p>
              <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#241B1E] leading-tight">
                {product.name}
              </h2>
            </div>

            <div className="flex items-baseline gap-4">
              <span className="text-2xl font-semibold text-[#241B1E] tabular-nums">
                {formatBRL(unitPrice)}
              </span>
              <span className="text-xs text-[#6E5F64]">
                {mode === 'atacado'
                  ? `Valor unitário no atacado (mín. ${product.minWholesaleQty} un.)`
                  : `Atacado: ${formatBRL(product.priceWholesale)} a partir de ${product.minWholesaleQty} un.`}
              </span>
            </div>

            <p className="text-sm text-[#6E5F64] leading-relaxed">{product.description}</p>

            {/* Modality toggle */}
            <div>
              <p className="text-xs font-medium text-[#241B1E] mb-2">Modalidade de compra</p>
              <div className="inline-flex p-1 bg-[#F6EFF1] rounded-lg gap-1">
                <button
                  type="button"
                  onClick={() => handleModeChange('varejo')}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === 'varejo'
                      ? 'bg-white text-[#241B1E] shadow-xs'
                      : 'text-[#6E5F64] hover:text-[#241B1E]'
                  }`}
                >
                  Varejo · {formatBRL(product.priceRetail)}
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('atacado')}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === 'atacado'
                      ? 'bg-white text-[#241B1E] shadow-xs'
                      : 'text-[#6E5F64] hover:text-[#241B1E]'
                  }`}
                >
                  Atacado · {formatBRL(product.priceWholesale)}
                </button>
              </div>
            </div>

            {/* Sizes */}
            <div>
              <p className="text-xs font-medium text-[#241B1E] mb-2">Tamanho</p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSize(option)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      size === option
                        ? 'bg-[#241B1E] text-white border-[#241B1E]'
                        : 'bg-white text-[#241B1E] border-[#EAE0E3] hover:border-[#B83B66]'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Personalization */}
            {product.allowPersonalization && (
              <div>
                <label
                  htmlFor="product-personalization"
                  className="block text-xs font-medium text-[#241B1E] mb-1.5"
                >
                  Nome ou tema para personalizar (opcional)
                </label>
                <input
                  id="product-personalization"
                  type="text"
                  maxLength={80}
                  value={personalization}
                  onChange={(e) => setPersonalization(e.target.value)}
                  placeholder="Ex.: Eloíse, número 10 ou cor desejada"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFAFB] border border-[#EAE0E3] rounded-lg focus:outline-none focus:border-[#B83B66]"
                />
              </div>
            )}
          </div>

          {/* Quantity + CTA */}
          <div className="pt-4 border-t border-[#EAE0E3] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="inline-flex items-center justify-between border border-[#EAE0E3] rounded-lg bg-[#FCFAFB]">
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) =>
                    Math.max(mode === 'atacado' ? product.minWholesaleQty : 1, q - 1)
                  )
                }
                aria-label="Diminuir quantidade"
                className="w-10 h-11 flex items-center justify-center text-[#241B1E] hover:bg-[#F6EFF1] rounded-l-lg cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold text-[#241B1E] tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(500, q + 1))}
                aria-label="Aumentar quantidade"
                className="w-10 h-11 flex items-center justify-center text-[#241B1E] hover:bg-[#F6EFF1] rounded-r-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#B83B66] rounded-lg hover:bg-[#9C2F55] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">Adicionar · {formatBRL(subtotal)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
