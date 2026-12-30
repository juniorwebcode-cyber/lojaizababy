import {
  ArrowRight,
  Award,
  Heart,
  Instagram,
  LayoutGrid,
  Lock,
  MessageCircle,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AdminLoginModal } from './components/AdminLoginModal.tsx';
import { AdminPanel } from './components/AdminPanel.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { FloatingWidgets } from './components/FloatingWidgets.tsx';
import { Header } from './components/Header.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { ProductCard } from './components/ProductCard.tsx';
import { ProductModal } from './components/ProductModal.tsx';
import { CLIENT_HIGHLIGHTS, DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from './data/seed.ts';
import { useScrollReveal } from './hooks/useScrollReveal.ts';
import { syncOrderToFirestore, testConnection } from './lib/firebase.ts';
import { buildWhatsAppDirectUrl } from './lib/format.ts';
import {
  DEFAULT_CATEGORIES,
  type CartItem,
  type Order,
  type Product,
  type ProductCategory,
  type StoreCategory,
  type StoreSettings,
} from './types.ts';

const CART_STORAGE_KEY = 'isa_baby_bag_v1';
const FAVORITES_STORAGE_KEY = 'isa_baby_favorites_v1';
const ADMIN_TOKEN_KEY = 'isa_baby_admin_token';

const FALLBACK_CATEGORY_IMAGES: Record<string, string> = {
  'bunda-rica': '/assets/products/bunda-rica-vermelho-laco.jpg',
  tematicos: '/assets/products/bunda-rica-brasil.jpg',
  calcinhas: '/assets/products/calcinhas-rosa-cetim.jpg',
  bolsas: '/assets/products/bolsa-moranguinho.jpg',
  lacos: '/assets/products/laco-rose-perolas.jpg',
};

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState<StoreCategory[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [bannerVisible, setBannerVisible] = useState(true);

  const [category, setCategory] = useState<ProductCategory | 'todos' | 'favoritos'>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'destaques' | 'menor' | 'maior'>('destaques');
  const [gridCols, setGridCols] = useState<3 | 4>(3);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<CartItem[]>(loadInitialCart);
  const [favorites, setFavorites] = useState<string[]>(loadInitialFavorites);
  const [toast, setToast] = useState<string | null>(null);

  // Admin state
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string>(
    () => sessionStorage.getItem(ADMIN_TOKEN_KEY) || ''
  );
  const [adminEmail, setAdminEmail] = useState<string>('');

  const showToast = (text: string) => {
    setToast(text);
    setTimeout(() => setToast((prev) => (prev === text ? null : prev)), 3000);
  };

  const loadStore = async () => {
    try {
      const res = await fetch('/api/store');
      if (!res.ok) return;
      const data = await res.json();
      if (data.settings) setSettings(data.settings);
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
        setCategory((prev) =>
          prev === 'todos' ||
          prev === 'favoritos' ||
          data.categories.some((c: StoreCategory) => c.id === prev)
            ? prev
            : 'todos'
        );
      }
      if (Array.isArray(data.products) && data.products.length > 0) {
        setProducts(data.products);
      }
    } catch {
      // Keeps initial authentic catalog visible immediately
    }
  };

  useEffect(() => {
    testConnection();
    loadStore();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  useScrollReveal([products.length, category]);

  const handleToggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removido dos favoritos' : 'Salvo nos seus favoritos');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleSelectEditorialCategory = (catId: ProductCategory) => {
    setCategory(catId);
    const el = document.getElementById('colecao');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenAdmin = async () => {
    try {
      const res = await fetch('/api/admin/session', {
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
      });
      const data = await res.json();
      if (data.authenticated) {
        setAdminEmail(data.email || 'admin@x.com');
        setAdminPanelOpen(true);
        return;
      }
    } catch {
      // Fallback to login modal
    }
    setAdminLoginOpen(true);
  };

  const handleAdminLoginSuccess = (token: string, email: string) => {
    setAdminToken(token);
    setAdminEmail(email);
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    setAdminLoginOpen(false);
    setAdminPanelOpen(true);
  };

  const handleAdminLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch {
      // Ignore network errors
    }
    setAdminToken('');
    setAdminEmail('');
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdminPanelOpen(false);
  };

  const handleAddToBag = ({
    product,
    size,
    quantity,
    mode,
    personalization,
  }: {
    product: Product;
    size: string;
    quantity: number;
    mode: 'varejo' | 'atacado';
    personalization?: string;
  }) => {
    const key = `${product.id}__${size}__${mode}__${personalization || ''}`;
    const unitPrice = mode === 'atacado' ? product.priceWholesale : product.priceRetail;

    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: Math.min(500, item.quantity + quantity) } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          productName: product.name,
          imageUrl: product.imageUrl,
          size,
          quantity,
          mode,
          priceRetail: product.priceRetail,
          priceWholesale: product.priceWholesale,
          minWholesaleQty: product.minWholesaleQty,
          unitPrice,
          personalization,
        },
      ];
    });
    showToast(`${product.name} adicionado à sacola`);
  };

  const handleQuickAdd = (product: Product) => {
    handleAddToBag({
      product,
      size: product.sizes[0] || 'Único',
      quantity: 1,
      mode: 'varejo',
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) => {
          if (item.key !== key) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          const nextMode =
            item.mode === 'atacado' && nextQty < item.minWholesaleQty ? 'varejo' : item.mode;
          return {
            ...item,
            quantity: nextQty,
            mode: nextMode,
            unitPrice: nextMode === 'atacado' ? item.priceWholesale : item.priceRetail,
          };
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleOrderCreated = (order: Order) => {
    syncOrderToFirestore(order).catch(() => {});
  };

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const spotlightProduct = useMemo(() => {
    return (
      products.find((p) => p.id === 'conjunto-meu-primeiro-natal' && p.active) ||
      products.find((p) => p.featured && p.active) ||
      products[0] ||
      null
    );
  }, [products]);

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.active) return false;
      if (category === 'favoritos') {
        if (!favorites.includes(p.id)) return false;
      } else if (category !== 'todos' && p.category !== category) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.description} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'menor') {
      return [...list].sort((a, b) => a.priceRetail - b.priceRetail);
    }
    if (sortBy === 'maior') {
      return [...list].sort((a, b) => b.priceRetail - a.priceRetail);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, category, favorites, searchQuery, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFAFB] text-[#241B1E]">
      {/* Slim announcement strip */}
      {bannerVisible && settings.announcement && (
        <div className="bg-[#1E1518] text-[#F9F2F4] text-[12px] tracking-[0.03em] py-2 px-10 text-center relative">
          <p className="truncate">{settings.announcement}</p>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Fechar aviso"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F9F2F4]/70 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header with complete Isa Baby logo placed cleanly before brand name */}
      <Header
        storeName={settings.storeName}
        bagCount={bagCount}
        onOpenBag={() => setBagOpen(true)}
      />

      <main className="flex-1">
        {/* 1. EDITORIAL HERO SECTION */}
        <HeroSection
          settings={settings}
          spotlightProduct={spotlightProduct}
          onSelectProduct={setSelectedProduct}
        />

        {/* 2. CURATED VISUAL CATEGORY GATEWAYS */}
        <section id="categorias" className="max-w-[1280px] mx-auto px-5 md:px-8 pt-16 md:pt-22">
          <div className="reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="h-[1px] w-6 bg-[#B83B66]" aria-hidden="true" />
                <span className="text-[11px] tracking-[0.14em] uppercase text-[#7A5E68] font-medium">
                  Linhas do ateliê
                </span>
              </div>
              <h2 className="font-display text-3xl md:text-[40px] font-medium text-[#1E1518] leading-tight">
                Navegue por linha
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setCategory('todos');
                document.getElementById('colecao')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group inline-flex items-center gap-2 text-sm font-medium text-[#241B1E] hover:text-[#B83B66] transition-colors cursor-pointer"
            >
              <span>Ver toda a coleção</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.slice(0, 4).map((tile, idx) => {
              const tileImage =
                tile.imageUrl ||
                products.find((p) => p.category === tile.id)?.imageUrl ||
                FALLBACK_CATEGORY_IMAGES[tile.id] ||
                '/assets/products/bunda-rica-rosa-bebe.jpg';
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleSelectEditorialCategory(tile.id)}
                  style={{ transitionDelay: `${idx * 60}ms` }}
                  className="reveal group relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#F6EFF1] border border-[#EAE0E3] text-left cursor-pointer"
                >
                  <img
                    src={tileImage}
                    alt={tile.label}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#1A1114]/82 via-[#1A1114]/22 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-medium text-white leading-snug">
                        {tile.label}
                      </h3>
                      <p className="text-xs text-white/80 mt-1">
                        {tile.subtitle || 'Ver peças desta categoria'}
                      </p>
                    </div>
                    <span className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shrink-0 transition-all duration-300 group-hover:bg-[#B83B66] group-hover:border-[#B83B66]">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. FEATURED COLLECTION GRID */}
        <section id="colecao" className="max-w-[1280px] mx-auto px-5 md:px-8 py-20 md:py-24">
          <div className="reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="h-[1px] w-6 bg-[#B83B66]" aria-hidden="true" />
                <span className="text-[11px] tracking-[0.14em] uppercase text-[#7A5E68] font-medium">
                  Catálogo {settings.instagramHandle}
                </span>
              </div>
              <h2 className="font-display text-3xl md:text-[42px] font-medium text-[#1E1518] leading-tight">
                Peças em destaque
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:flex-none">
                <Search className="w-4 h-4 text-[#6E5F64] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar peça, tema..."
                  className="w-full sm:w-56 pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E5D7DC] rounded-full focus:outline-none focus:border-[#B83B66] transition-colors"
                />
              </div>
              <select
                aria-label="Ordenar produtos"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'destaques' | 'menor' | 'maior')}
                className="px-4 py-2.5 text-sm bg-white border border-[#E5D7DC] rounded-full focus:outline-none focus:border-[#B83B66] cursor-pointer"
              >
                <option value="destaques">Destaques</option>
                <option value="menor">Menor preço</option>
                <option value="maior">Maior preço</option>
              </select>
              <button
                type="button"
                onClick={() => setGridCols((c) => (c === 3 ? 4 : 3))}
                title={gridCols === 3 ? 'Alternar para 4 colunas' : 'Alternar para 3 colunas'}
                className="hidden xl:inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-[#5B4D52] bg-white border border-[#E5D7DC] rounded-full hover:border-[#B83B66] hover:text-[#B83B66] transition-colors cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="tabular-nums">{gridCols} col.</span>
              </button>
            </div>
          </div>

          {/* Editorial underline category filter bar */}
          <div className="flex items-center gap-7 overflow-x-auto border-b border-[#EAE0E3] mb-10">
            {[{ id: 'todos', label: 'Todos' }, ...categories].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`pb-3.5 text-[13px] font-medium border-b-2 transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat.id
                    ? 'border-[#B83B66] text-[#1E1518]'
                    : 'border-transparent text-[#736268] hover:text-[#1E1518]'
                }`}
              >
                {cat.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCategory('favoritos')}
              className={`pb-3.5 inline-flex items-center gap-1.5 text-[13px] font-medium border-b-2 transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                category === 'favoritos'
                  ? 'border-[#B83B66] text-[#1E1518]'
                  : 'border-transparent text-[#736268] hover:text-[#1E1518]'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span className="tabular-nums">Favoritos ({favorites.length})</span>
            </button>
          </div>

          {visibleProducts.length === 0 ? (
            <div className="bg-white border border-[#EAE0E3] rounded-2xl p-14 text-center space-y-3">
              <p className="font-display text-2xl font-medium text-[#1E1518]">
                {category === 'favoritos'
                  ? 'Sua lista de favoritos está vazia'
                  : 'Nenhuma peça encontrada'}
              </p>
              <p className="text-sm text-[#6E5F64]">
                {category === 'favoritos'
                  ? 'Toque no coração das peças que você mais gostar para salvá-las aqui.'
                  : 'Limpe a busca ou explore outra categoria da coleção.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('todos');
                  setSearchQuery('');
                }}
                className="mt-2 px-5 py-2.5 text-xs font-medium text-white bg-[#241B1E] rounded-full hover:bg-[#B83B66] transition-colors cursor-pointer"
              >
                Ver todas as peças
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${
                gridCols === 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'
              } gap-7`}
            >
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categories={categories}
                  isFavorite={favorites.includes(product.id)}
                  onToggleFavorite={handleToggleFavorite}
                  onQuickView={setSelectedProduct}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          )}
        </section>

        {/* 4. LUXURY DARK CONTRAST CAMPAIGN BAND (ATELIÊ & ATACADO) */}
        <section
          id="atelie"
          className="bg-[#1E1518] text-[#FCFAFB] relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 -right-40 w-[560px] h-[560px] rounded-full bg-[#B83B66]/14 blur-3xl"
          />

          <div
            id="atacado"
            className="relative max-w-[1280px] mx-auto px-5 md:px-8 py-20 md:py-26 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center"
          >
            <div className="reveal lg:col-span-5">
              <div className="p-2.5 rounded-t-[160px] rounded-b-2xl border border-white/15 bg-white/5 backdrop-blur-xs">
                <div className="aspect-[4/5] rounded-t-[150px] rounded-b-xl overflow-hidden bg-[#2A1F23]">
                  <img
                    src="/assets/products/atelie-costura.jpg"
                    alt="Costura artesanal no ateliê Isa Baby"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
              </div>
            </div>

            <div className="reveal lg:col-span-7 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="h-[1px] w-8 bg-[#D98BA6]" aria-hidden="true" />
                  <span className="text-[11px] tracking-[0.16em] uppercase text-[#E3B4C4] font-medium">
                    Savoir-faire · Atacado &amp; Varejo
                  </span>
                </div>

                <h2 className="font-display text-3xl md:text-[44px] font-medium leading-[1.1] text-white text-balance">
                  Confecção própria pensada para{' '}
                  <em className="italic font-normal text-[#E5A7BC]">encantar</em> e
                  escalar sua revenda
                </h2>

                <p className="text-[15px] md:text-base text-[#D7C9CE] leading-relaxed max-w-xl">
                  Cada conjunto bunda rica, calcinha de renda, laço e bolsa personalizada
                  nasce diretamente nas nossas máquinas em {settings.cityState}. Atendemos
                  famílias no varejo e lojistas em todo o Brasil com tabela especial de
                  fábrica.
                </p>
              </div>

              <div className="divide-y divide-white/12 border-y border-white/12">
                <div className="py-5 flex items-baseline gap-6">
                  <span className="font-display text-lg text-[#E5A7BC] tabular-nums shrink-0">
                    01.
                  </span>
                  <div>
                    <p className="font-medium text-white">Pedido mínimo flexível</p>
                    <p className="text-sm text-[#CBBBC1] mt-0.5">
                      Condições especiais de atacado a partir de {settings.wholesaleMinQty}{' '}
                      peças, podendo variar modelos e tamanhos.
                    </p>
                  </div>
                </div>
                <div className="py-5 flex items-baseline gap-6">
                  <span className="font-display text-lg text-[#E5A7BC] tabular-nums shrink-0">
                    02.
                  </span>
                  <div>
                    <p className="font-medium text-white">Personalização sob medida</p>
                    <p className="text-sm text-[#CBBBC1] mt-0.5">
                      Nomes bordados em faixas, kits de irmãos, mesversários, times e
                      lembrancinhas exclusivas.
                    </p>
                  </div>
                </div>
                <div className="py-5 flex items-baseline gap-6">
                  <span className="font-display text-lg text-[#E5A7BC] tabular-nums shrink-0">
                    03.
                  </span>
                  <div>
                    <p className="font-medium text-white">Envio seguro para todo o país</p>
                    <p className="text-sm text-[#CBBBC1] mt-0.5">
                      Postagem rápida com código de rastreio pelos Correios ou
                      transportadora.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3.5 pt-1">
                <a
                  href={buildWhatsAppDirectUrl(
                    settings.whatsappNumber,
                    'Olá Isa Baby! Gostaria de receber o catálogo e a tabela de atacado.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-medium text-[#1E1518] bg-[#F3DCE4] rounded-full hover:bg-white transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Solicitar tabela de atacado</span>
                </a>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium text-white border border-white/25 rounded-full hover:border-[#E5A7BC] hover:text-[#E5A7BC] transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                  <span>Acompanhar {settings.instagramHandle}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 5. LOOKBOOK & DEPOIMENTOS DE CLIENTES */}
        <section id="clientes" className="max-w-[1280px] mx-auto px-5 md:px-8 py-20 md:py-24">
          <div className="reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="h-[1px] w-6 bg-[#B83B66]" aria-hidden="true" />
                <span className="text-[11px] tracking-[0.14em] uppercase text-[#7A5E68] font-medium">
                  Comunidade {settings.instagramHandle}
                </span>
              </div>
              <h2 className="font-display text-3xl md:text-[42px] font-medium text-[#1E1518] leading-tight">
                Momentos reais das nossas clientes
              </h2>
            </div>

            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-sm font-medium text-[#B83B66] hover:text-[#9C2F55]"
            >
              <Instagram className="w-4 h-4" />
              <span className="nav-link-underline">Seguir no Instagram</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {CLIENT_HIGHLIGHTS.map((item, idx) => (
              <figure
                key={item.customerName}
                style={{ transitionDelay: `${idx * 80}ms` }}
                className="reveal group bg-white border border-[#ECE2E6] rounded-2xl overflow-hidden flex flex-col transition-shadow duration-500 hover:shadow-[0_18px_40px_rgba(36,27,30,0.07)]"
              >
                <div className="aspect-[4/3] bg-[#F6EFF1] overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={`${item.product} — cliente ${item.customerName}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <p className="text-[11px] tracking-[0.08em] uppercase text-[#B83B66] font-medium tabular-nums">
                      Avaliação 5,0 / 5 · Verificada
                    </p>
                    <blockquote className="text-[15px] text-[#241B1E] leading-relaxed font-normal">
                      “{item.quote}”
                    </blockquote>
                  </div>
                  <figcaption className="text-xs text-[#6E5F64] pt-4 border-t border-[#F4ECEF]">
                    <span className="font-semibold text-[#1E1518]">{item.customerName}</span> ·{' '}
                    {item.city}
                    <br />
                    <span className="text-[#857278]">{item.product}</span>
                  </figcaption>
                </div>
              </figure>
            ))}
          </div>
        </section>

        {/* 6. PRE-FOOTER SERVICE ASSURANCE STRIP */}
        <section className="border-t border-[#EAE0E3] bg-[#F8F1F4]/60">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex items-start gap-3.5">
              <Truck className="w-5 h-5 text-[#B83B66] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#1E1518]">Envio para todo o Brasil</p>
                <p className="text-xs text-[#6E5F64] mt-1">
                  Despacho rápido com código de rastreio em cada pedido.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Award className="w-5 h-5 text-[#B83B66] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#1E1518]">Acabamento de ateliê</p>
                <p className="text-xs text-[#6E5F64] mt-1">
                  Rendas macias, laços de cetim e costura reforçada.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-[#B83B66] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#1E1518]">Compra protegida</p>
                <p className="text-xs text-[#6E5F64] mt-1">
                  Pagamento via Pix, cartão ou direto com nossa equipe.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <ShoppingBag className="w-5 h-5 text-[#B83B66] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#1E1518]">Atacado &amp; varejo</p>
                <p className="text-xs text-[#6E5F64] mt-1">
                  Condições especiais para revendedoras e lembrancinhas.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* INTERNATIONAL LUXURY FOOTER */}
      <footer className="bg-white border-t border-[#EAE0E3]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 pt-16 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-14 border-b border-[#EAE0E3]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-full overflow-hidden bg-[#FFF4F7] ring-1 ring-[#E4CFD6] flex items-center justify-center shrink-0">
                  <img
                    src="/assets/products/logo-isa-baby.png"
                    alt={settings.storeName}
                    className="w-full h-full object-contain scale-[1.03]"
                  />
                </span>
                <span className="font-display text-2xl font-semibold text-[#1E1518]">
                  {settings.storeName}
                </span>
              </div>
              <p className="text-sm text-[#6E5F64] leading-relaxed max-w-xs">{settings.bio}</p>
            </div>

            <div className="space-y-3 text-sm">
              <p className="font-semibold text-[#1E1518] tracking-[0.02em]">Coleção</p>
              <ul className="space-y-2 text-[#6E5F64]">
                {categories.slice(0, 6).map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectEditorialCategory(cat.id)}
                      className="hover:text-[#B83B66] transition-colors cursor-pointer"
                    >
                      {cat.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 text-sm">
              <p className="font-semibold text-[#1E1518] tracking-[0.02em]">Ateliê</p>
              <ul className="space-y-2 text-[#6E5F64]">
                <li>
                  <a href="#categorias" className="hover:text-[#B83B66] transition-colors">
                    Categorias
                  </a>
                </li>
                <li>
                  <a href="#atacado" className="hover:text-[#B83B66] transition-colors">
                    Atacado e revenda
                  </a>
                </li>
                <li>
                  <a href="#atelie" className="hover:text-[#B83B66] transition-colors">
                    Nossa costura
                  </a>
                </li>
                <li>
                  <a href="#clientes" className="hover:text-[#B83B66] transition-colors">
                    Clientes reais
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3 text-sm">
              <p className="font-semibold text-[#1E1518] tracking-[0.02em]">Atendimento</p>
              <ul className="space-y-2 text-[#6E5F64]">
                <li>
                  <a
                    href={buildWhatsAppDirectUrl(
                      settings.whatsappNumber,
                      'Olá Isa Baby! Gostaria de fazer um pedido.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#B83B66] transition-colors"
                  >
                    WhatsApp: {settings.whatsappDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#B83B66] transition-colors"
                  >
                    Instagram: {settings.instagramHandle}
                  </a>
                </li>
                {settings.shopeeUrl && (
                  <li>
                    <a
                      href={settings.shopeeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#B83B66] transition-colors"
                    >
                      Destaques e Shopee
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col items-center gap-3 text-center">
            <p className="text-xs text-[#6E5F64]">{settings.footerNote}</p>
            {/* Admin panel access centered cleanly at the bottom of the footer */}
            <button
              type="button"
              onClick={handleOpenAdmin}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-[#6E5F64] hover:text-[#B83B66] transition-colors rounded-full hover:bg-[#F6EFF1] cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Painel Admin</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Toast confirmation (positioned clear of floating buttons) */}
      {toast && (
        <div className="fixed top-20 right-5 z-40 animate-fade-up bg-[#1E1518] text-white text-sm px-5 py-3 rounded-full shadow-[0_14px_36px_rgba(30,21,24,0.28)] flex items-center gap-3.5">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setBagOpen(true);
            }}
            className="text-xs font-semibold text-[#F4A8C2] hover:text-white cursor-pointer whitespace-nowrap"
          >
            Ver sacola
          </button>
        </div>
      )}

      <FloatingWidgets settings={settings} />

      <ProductModal
        product={selectedProduct}
        categories={categories}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
      />

      <CartDrawer
        open={bagOpen}
        items={bagItems}
        settings={settings}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBagItems([])}
        onOrderCreated={handleOrderCreated}
      />

      <AdminLoginModal
        open={adminLoginOpen}
        onClose={() => setAdminLoginOpen(false)}
        onSuccess={handleAdminLoginSuccess}
      />

      <AdminPanel
        open={adminPanelOpen}
        token={adminToken}
        adminEmail={adminEmail || 'admin@x.com'}
        onClose={() => setAdminPanelOpen(false)}
        onLogout={handleAdminLogout}
        onDataChanged={loadStore}
      />
    </div>
  );
}
