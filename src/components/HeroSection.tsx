import { ArrowRight, ArrowUpRight, Instagram } from 'lucide-react';
import { formatBRL } from '../lib/format.ts';
import type { Product, StoreSettings } from '../types.ts';

interface HeroSectionProps {
  settings: StoreSettings;
  spotlightProduct: Product | null;
  onSelectProduct: (product: Product) => void;
}

const MARQUEE_ITEMS = [
  'Renda Chantilly Francesa',
  'Linha Noite & Cetim',
  'Bodies & Corsets',
  'Edição Couture com Pérolas',
  'Kits Presenteáveis',
  'Modelagem P ao GG',
  'Atacado e Varejo',
  'Embalagem Discreta Nacional',
];

export function HeroSection({
  settings,
  spotlightProduct,
  onSelectProduct,
}: HeroSectionProps) {
  return (
    <section id="inicio" className="relative bg-[#120D10] text-[#FAF7F4] overflow-hidden">
      {/* Full-bleed luxury campaign photography with measured editorial scrim */}
      <div className="relative min-h-[78vh] lg:min-h-[84vh] flex items-end lg:items-center">
        <img
          src="/src/assets/images/encantada_campaign_hero_1798640744803.jpg"
          alt="Campanha Maison Encantada — Lingerie em renda Chantilly e seda sobre mármore"
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01] animate-fade-in"
        />

        {/* Dual measured scrim for crisp >= 4.5:1 editorial legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0E0A0C]/90 via-[#120D10]/58 to-[#120D10]/18"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#120D10]/85 via-transparent to-[#120D10]/25"
        />

        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-5 md:px-10 py-16 md:py-24 flex flex-col lg:flex-row lg:items-end justify-between gap-12">
          {/* Primary editorial campaign focal anchor */}
          <div className="max-w-[640px] space-y-7">
            <div className="flex items-center gap-3.5 animate-fade-up">
              <span className="h-[1px] w-10 bg-[#D9C3A1]" aria-hidden="true" />
              <span className="text-[12px] tracking-[0.14em] text-[#E6D6BC] font-normal">
                {settings.storeName} · Lingerie &amp; Moda Íntima · {settings.instagramHandle}
              </span>
            </div>

            <h1 className="font-display text-[clamp(2.35rem,6vw,5rem)] font-normal leading-[1.03] tracking-[-0.015em] text-[#FAF7F4] text-balance animate-fade-up-delay-1">
              Seda, renda e <em className="italic font-normal text-[#E7CBA0]">presença</em> em
              cada silhueta.
            </h1>

            <p className="text-[15px] md:text-[16px] text-[#E8DDD6]/90 leading-[1.7] max-w-[490px] font-normal animate-fade-up-delay-2">
              {settings.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-2 animate-fade-up-delay-3">
              <a
                href="#colecao"
                className="group inline-flex items-center gap-3 px-8 py-3.5 text-[12px] font-medium tracking-[0.09em] uppercase text-[#120D10] bg-[#FAF7F4] hover:bg-[#E7CBA0] transition-colors duration-300 whitespace-nowrap"
              >
                <span>Explorar coleção</span>
                <ArrowRight className="w-4 h-4 stroke-[1.6] transition-transform duration-300 group-hover:translate-x-1" />
              </a>

              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nav-link-underline inline-flex items-center gap-2 py-2 text-[13px] font-normal tracking-[0.03em] text-[#FAF7F4]/90 hover:text-[#E7CBA0] transition-colors whitespace-nowrap"
              >
                <Instagram className="w-4 h-4 stroke-[1.6]" />
                <span>Acompanhar {settings.instagramHandle}</span>
              </a>
            </div>
          </div>

          {/* Minimalist couture campaign piece preview (bottom-right desktop) */}
          {spotlightProduct && (
            <button
              type="button"
              onClick={() => onSelectProduct(spotlightProduct)}
              className="hidden lg:flex animate-soft-float group items-center gap-4 p-3 pr-5 bg-[#120D10]/78 backdrop-blur-md border border-[#FAF7F4]/18 hover:border-[#D9C3A1]/70 transition-colors text-left cursor-pointer max-w-[310px] shrink-0"
            >
              <div className="w-[74px] h-[94px] overflow-hidden bg-[#231A1F] shrink-0">
                <img
                  src={spotlightProduct.imageUrl}
                  alt={spotlightProduct.name}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-[11px] tracking-[0.12em] uppercase text-[#D9C3A1]">
                  Peça da Campanha
                </p>
                <p className="font-display text-[19px] leading-snug text-[#FAF7F4] line-clamp-2">
                  {spotlightProduct.name}
                </p>
                <p className="text-[12px] text-[#E6D6BC]/85 tabular-nums pt-0.5 inline-flex items-center gap-1.5">
                  <span>{formatBRL(spotlightProduct.priceRetail)}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#D9C3A1] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </p>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Full-width quiet credentials bar below campaign fold */}
      <div className="border-t border-[#FAF7F4]/12 bg-[#161013]">
        <div className="max-w-[1360px] mx-auto px-5 md:px-10 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-10 divide-y sm:divide-y-0 sm:divide-x divide-[#FAF7F4]/10">
          <div className="pt-2 sm:pt-0">
            <p className="font-display text-2xl text-[#FAF7F4] font-normal tracking-[0.02em]">
              P ao GG
            </p>
            <p className="text-[12px] text-[#C8B9B2] mt-0.5">
              Modelagem anatômica com forro 100% algodão
            </p>
          </div>
          <div className="pt-5 sm:pt-0 sm:pl-10">
            <p className="font-display text-2xl text-[#FAF7F4] font-normal tracking-[0.02em] tabular-nums">
              {settings.wholesaleMinQty}+ peças
            </p>
            <p className="text-[12px] text-[#C8B9B2] mt-0.5">
              Tabela diferenciada para revendedoras no atacado
            </p>
          </div>
          <div className="pt-5 sm:pt-0 sm:pl-10">
            <p className="font-display text-2xl text-[#FAF7F4] font-normal tracking-[0.02em]">
              Envio Discreto
            </p>
            <p className="text-[12px] text-[#C8B9B2] mt-0.5">
              Embalagem neutra com rastreio para todo o Brasil
            </p>
          </div>
        </div>
      </div>

      {/* Subtle hairline maison marquee */}
      <div className="border-t border-[#FAF7F4]/10 bg-[#FAF7F4] text-[#4C4246] py-3.5 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-12 whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-12 text-[11px] tracking-[0.14em] uppercase font-normal"
            >
              <span>{item}</span>
              <span aria-hidden="true" className="text-[#B08D57] text-[10px]">
                ◆
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
