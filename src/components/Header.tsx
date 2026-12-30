import { ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';

interface HeaderProps {
  storeName: string;
  bagCount: number;
  onOpenBag: () => void;
}

export function Header({ storeName, bagCount, onOpenBag }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 transition-all duration-300 border-b ${
        scrolled
          ? 'bg-[#FCFAFB]/95 backdrop-blur-md border-[#E4D6DB] shadow-[0_6px_28px_rgba(36,27,30,0.06)]'
          : 'bg-[#FCFAFB]/90 backdrop-blur-sm border-[#EAE0E3]'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Complete circular logo perfectly fitted before the brand name */}
        <a
          href="#inicio"
          className="group inline-flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83B66] rounded-full pr-1"
          aria-label={`${storeName} — Início`}
        >
          <span className="relative w-11 h-11 md:w-12 md:h-12 rounded-full overflow-hidden bg-[#FFF4F7] ring-1 ring-[#E4CFD6] shadow-[0_2px_10px_rgba(184,59,102,0.12)] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
            <img
              src="/assets/products/logo-isa-baby.png"
              alt={`Logotipo ${storeName}`}
              className="w-full h-full object-contain scale-[1.03]"
            />
          </span>
          <span className="font-display text-[22px] md:text-[24px] font-semibold tracking-[-0.02em] text-[#241B1E] group-hover:text-[#B83B66] transition-colors">
            {storeName}
          </span>
        </a>

        {/* Zone 2: Clean single-line editorial navigation */}
        <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium tracking-[0.02em] text-[#5B4D52]">
          <a
            href="#categorias"
            className="nav-link-underline hover:text-[#241B1E] transition-colors whitespace-nowrap shrink-0"
          >
            Categorias
          </a>
          <a
            href="#colecao"
            className="nav-link-underline hover:text-[#241B1E] transition-colors whitespace-nowrap shrink-0"
          >
            Coleção
          </a>
          <a
            href="#atacado"
            className="nav-link-underline hover:text-[#241B1E] transition-colors whitespace-nowrap shrink-0"
          >
            Atacado
          </a>
          <a
            href="#atelie"
            className="nav-link-underline hover:text-[#241B1E] transition-colors whitespace-nowrap shrink-0"
          >
            Ateliê
          </a>
          <a
            href="#clientes"
            className="nav-link-underline hover:text-[#241B1E] transition-colors whitespace-nowrap shrink-0"
          >
            Clientes
          </a>
        </nav>

        {/* Zone 3: Single primary shopping bag action */}
        <button
          type="button"
          onClick={onOpenBag}
          className="inline-flex items-center gap-2.5 px-5 py-2.5 text-[13px] font-medium text-white bg-[#241B1E] rounded-full hover:bg-[#B83B66] transition-all duration-300 shadow-[0_4px_14px_rgba(36,27,30,0.14)] hover:shadow-[0_6px_18px_rgba(184,59,102,0.28)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          <span className="tabular-nums">Sacola ({bagCount})</span>
        </button>
      </div>
    </header>
  );
}
