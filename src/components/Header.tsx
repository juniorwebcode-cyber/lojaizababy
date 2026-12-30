import { Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface HeaderProps {
  storeName: string;
  bagCount: number;
  onOpenBag: () => void;
}

const NAV_LINKS = [
  { href: '#categorias', label: 'Linhas' },
  { href: '#colecao', label: 'Catálogo' },
  { href: '#atacado', label: 'Atacado' },
  { href: '#sobre', label: 'A Marca' },
  { href: '#clientes', label: 'Clientes' },
];

export function Header({ storeName, bagCount, onOpenBag }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 transition-colors duration-250 border-b ${
        scrolled
          ? 'bg-[#FAF7F4]/95 backdrop-blur-md border-[#DCD1C6] shadow-[0_8px_28px_rgba(18,13,16,0.06)]'
          : 'bg-[#FAF7F4]/94 backdrop-blur-sm border-[#E3DAD1]'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 h-[68px] md:h-[76px] flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Complete circular Encantada logo cleanly before Cormorant Garamond wordmark */}
        <a
          href="#inicio"
          onClick={() => setMenuOpen(false)}
          className="group inline-flex items-center gap-2.5 sm:gap-3.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#7A1F3D] pr-1 touch-manipulation"
          aria-label={`${storeName} — Início`}
        >
          <span className="relative w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full overflow-hidden bg-[#F972BE] ring-1 ring-[#D7C4B4] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
            <img
              src="/assets/products/logo-encantada.png"
              alt={`Logotipo ${storeName}`}
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </span>
          <span className="font-display text-[23px] sm:text-[26px] md:text-[30px] font-medium tracking-[0.04em] text-[#161114] group-hover:text-[#7A1F3D] transition-colors leading-none">
            {storeName}
          </span>
        </a>

        {/* Zone 2: 5 concise single-line luxury editorial navigation links */}
        <nav className="hidden md:flex items-center gap-7 lg:gap-9 text-[13px] font-normal tracking-[0.04em] text-[#5B5054]">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="nav-link-underline hover:text-[#161114] transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Bag button + sleek mobile menu button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="touch-manipulation inline-flex items-center gap-2 px-3.5 sm:px-5 py-2.5 text-[11px] sm:text-[12px] font-medium tracking-[0.06em] uppercase text-[#FAF7F4] bg-[#120D10] hover:bg-[#7A1F3D] transition-colors duration-250 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 stroke-[1.75]" />
            <span className="tabular-nums hidden sm:inline">Sacola ({bagCount})</span>
            <span className="tabular-nums sm:hidden">({bagCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu de navegação'}
            aria-expanded={menuOpen}
            className="md:hidden touch-manipulation w-10 h-10 flex items-center justify-center border border-[#DED4CA] bg-white text-[#161114] hover:border-[#7A1F3D] hover:text-[#7A1F3D] transition-colors cursor-pointer shrink-0"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile slide-down navigation drawer */}
      {menuOpen && (
        <nav
          aria-label="Menu mobile"
          className="md:hidden border-t border-[#E3DAD1] bg-[#FAF7F4] animate-fade-in"
        >
          <div className="px-5 py-4 flex flex-col divide-y divide-[#E8DFD6]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="touch-manipulation py-3.5 text-[13px] tracking-[0.08em] uppercase text-[#161114] hover:text-[#7A1F3D] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
