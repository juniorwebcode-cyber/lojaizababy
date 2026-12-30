import { ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import { buildWhatsAppDirectUrl, formatBRL } from '../lib/format.ts';
import type { Product, StoreSettings } from '../types.ts';

interface HeroSectionProps {
  settings: StoreSettings;
  spotlightProduct: Product | null;
  onSelectProduct: (product: Product) => void;
}

const MARQUEE_ITEMS = [
  'Conjuntos Bunda Rica',
  'Confecção Própria',
  'Calcinhas de Renda',
  'Looks de Mesversário',
  'Laços de Cetim & Pérolas',
  'Bolsas & Estojos Personalizados',
  'Atacado e Varejo',
  'Envio para Todo o Brasil',
];

export function HeroSection({
  settings,
  spotlightProduct,
  onSelectProduct,
}: HeroSectionProps) {
  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-[radial-gradient(ellipse_80%_70%_at_78%_18%,#F9E8EF_0%,#FCFAFB_58%,#FFFFFF_100%)] border-b border-[#EAE0E3]"
    >
      {/* Delicate architectural hairline arcs in the background */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 720"
        fill="none"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-45"
      >
        <circle cx="1020" cy="180" r="360" stroke="#E5CCD5" strokeWidth="0.8" />
        <circle cx="1020" cy="180" r="460" stroke="#EFE0E6" strokeWidth="0.7" />
        <circle cx="110" cy="640" r="240" stroke="#EFE0E6" strokeWidth="0.7" />
      </svg>

      <div className="relative max-w-[1280px] mx-auto px-5 md:px-8 pt-10 pb-14 md:pt-14 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left editorial headline column */}
          <div className="lg:col-span-6 space-y-7">
            <div className="flex items-center gap-3 animate-fade-up">
              <span className="h-[1px] w-8 bg-[#B83B66]" aria-hidden="true" />
              <span className="text-[12px] tracking-[0.14em] uppercase text-[#7A5E68] font-medium">
                Ateliê {settings.storeName} · {settings.instagramHandle}
              </span>
            </div>

            <h1 className="font-display text-[clamp(2.5rem,5vw,4.35rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[#1E1518] text-balance animate-fade-up-delay-1">
              Moda bebê artesanal{' '}
              <em className="italic font-normal text-[#B83B66]">feita à mão</em> para
              encantar.
            </h1>

            <p className="text-[16px] md:text-[17px] text-[#5D4E54] leading-[1.68] max-w-[500px] animate-fade-up-delay-2">
              {settings.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1 animate-fade-up-delay-3">
              <a
                href="#colecao"
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-medium text-white bg-[#241B1E] rounded-full hover:bg-[#B83B66] transition-all duration-300 shadow-[0_8px_24px_rgba(36,27,30,0.16)] hover:shadow-[0_10px_28px_rgba(184,59,102,0.28)] whitespace-nowrap"
              >
                <span>Explorar coleção</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </a>

              <a
                href={buildWhatsAppDirectUrl(
                  settings.whatsappNumber,
                  `Olá ${settings.storeName}! Vim pela loja online e gostaria de tirar uma dúvida.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-[#241B1E] bg-white/80 backdrop-blur-sm border border-[#DFCFD5] rounded-full hover:border-[#B83B66] hover:text-[#B83B66] transition-all duration-300 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Pedir no WhatsApp</span>
              </a>
            </div>

            {/* Quiet editorial credentials strip */}
            <div className="grid grid-cols-3 gap-6 pt-7 border-t border-[#EAE0E3] max-w-[500px] animate-fade-up-delay-3">
              <div>
                <p className="font-display text-2xl font-semibold text-[#1E1518] tabular-nums leading-none">
                  {settings.postsCount}
                </p>
                <p className="text-[11px] text-[#6E5F64] mt-1.5 tracking-[0.02em]">
                  Publicações reais
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#1E1518] tabular-nums leading-none">
                  {settings.wholesaleMinQty}+ pçs
                </p>
                <p className="text-[11px] text-[#6E5F64] mt-1.5 tracking-[0.02em]">
                  Preço de atacado
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#1E1518] leading-none">
                  Brasil
                </p>
                <p className="text-[11px] text-[#6E5F64] mt-1.5 tracking-[0.02em]">
                  Envio nacional
                </p>
              </div>
            </div>
          </div>

          {/* Right editorial arch gallery mosaic */}
          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-12 gap-4 items-end">
              {/* Primary tall arch-crowned portrait */}
              <div className="col-span-7 relative animate-fade-in">
                <div className="rounded-t-[180px] rounded-b-[24px] p-2 bg-white border border-[#E6D6DC] shadow-[0_24px_60px_rgba(36,27,30,0.09)]">
                  <div className="aspect-[3/4] rounded-t-[172px] rounded-b-[18px] overflow-hidden bg-[#F6EFF1] relative group">
                    <img
                      src="/assets/products/bebe-meu-primeiro-natal.jpg"
                      alt="Bebê vestindo conjunto Meu Primeiro Natal Isa Baby"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                    />
                  </div>
                </div>

                {/* Clickable editorial spotlight card */}
                {spotlightProduct && (
                  <button
                    type="button"
                    onClick={() => onSelectProduct(spotlightProduct)}
                    className="hidden sm:flex animate-soft-float absolute -left-6 bottom-6 items-center gap-3 p-2.5 pr-4 bg-white/95 backdrop-blur-md border border-[#E8D8DE] rounded-2xl shadow-[0_14px_36px_rgba(36,27,30,0.12)] hover:border-[#B83B66] transition-colors text-left cursor-pointer max-w-[235px]"
                  >
                    <img
                      src={spotlightProduct.imageUrl}
                      alt={spotlightProduct.name}
                      className="w-12 h-12 rounded-xl object-cover bg-[#F6EFF1] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] tracking-[0.08em] uppercase text-[#B83B66] font-medium">
                        Destaque
                      </p>
                      <p className="text-xs font-semibold text-[#1E1518] truncate">
                        {spotlightProduct.name}
                      </p>
                      <p className="text-xs font-medium text-[#6E5F64] tabular-nums">
                        {formatBRL(spotlightProduct.priceRetail)}
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#6E5F64] shrink-0" />
                  </button>
                )}
              </div>

              {/* Secondary stacked editorial frames */}
              <div className="col-span-5 flex flex-col gap-4 animate-fade-up-delay-2">
                <div className="p-1.5 bg-white rounded-2xl border border-[#E6D6DC] shadow-[0_16px_38px_rgba(36,27,30,0.07)]">
                  <div className="aspect-[4/4] rounded-xl overflow-hidden bg-[#F6EFF1] group">
                    <img
                      src="/assets/products/bunda-rica-melancia.jpg"
                      alt="Conjunto Bunda Rica Melancia Isa Baby"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                    />
                  </div>
                </div>
                <div className="p-1.5 bg-white rounded-2xl border border-[#E6D6DC] shadow-[0_16px_38px_rgba(36,27,30,0.07)]">
                  <div className="aspect-[4/4] rounded-xl overflow-hidden bg-[#F6EFF1] group">
                    <img
                      src="/assets/products/bunda-rica-rose-laco.jpg"
                      alt="Conjunto Bunda Rica Rosé Personalizado Isa Baby"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle luxury marquee strip */}
      <div className="border-t border-[#EAE0E3] bg-white/80 backdrop-blur-sm py-3.5 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-10 text-[12px] tracking-[0.1em] uppercase text-[#6E5F64] font-medium"
            >
              <span>{item}</span>
              <span aria-hidden="true" className="w-1 h-1 rounded-full bg-[#C98DA2]" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
