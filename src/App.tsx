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
import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { CinematicIntro } from './components/CinematicIntro.tsx';
import { FloatingWidgets } from './components/FloatingWidgets.tsx';
import { Header } from './components/Header.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { ProductCard } from './components/ProductCard.tsx';

const AdminLoginModal = lazy(() =>
  import('./components/AdminLoginModal.tsx').then((m) => ({ default: m.AdminLoginModal }))
);
const AdminPanel = lazy(() =>
  import('./components/AdminPanel.tsx').then((m) => ({ default: m.AdminPanel }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer.tsx').then((m) => ({ default: m.CartDrawer }))
);
const ProductModal = lazy(() =>
  import('./components/ProductModal.tsx').then((m) => ({ default: m.ProductModal }))
);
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

const CART_STORAGE_KEY = 'encantada_bag_v1';
const FAVORITES_STORAGE_KEY = 'encantada_favorites_v1';
const ADMIN_TOKEN_KEY = 'encantada_admin_token';

const FALLBACK_CATEGORY_IMAGES: Record<string, string> = {
  conjuntos: '/src/assets/images/encantada_noir_collection_1798640746738.jpg',
  'linha-noite': '/src/assets/images/encantada_ivory_bridal_1798640745469.jpg',
  bodies: '/src/assets/images/encantada_body_renda_1798640122211.jpg',
  calcinhas: '/src/assets/images/encantada_kit_calcinhas_1798640121840.jpg',
  especiais: '/src/assets/images/encantada_campaign_editorial_1798640745128.jpg',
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
  const [introVisible, setIntroVisible] = useState(true);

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

  const showToast = useCallback((text: string) => {
    setToast(text);
    setTimeout(() => setToast((prev) => (prev === text ? null : prev)), 3000);
  }, []);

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

  const handleToggleFavorite = useCallback((productId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removido dos favoritos' : 'Salvo nos seus favoritos');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  }, [showToast]);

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

  const handleAddToBag = useCallback(({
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
  }, [showToast]);

  const handleQuickAdd = useCallback((product: Product) => {
    handleAddToBag({
      product,
      size: product.sizes[0] || 'Único',
      quantity: 1,
      mode: 'varejo',
    });
  }, [handleAddToBag]);

  const handleUpdateQty = useCallback((key: string, delta: number) => {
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
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleOrderCreated = useCallback((order: Order) => {
    syncOrderToFirestore(order).catch(() => {});
  }, []);

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const spotlightProduct = useMemo(() => {
    return (
      products.find((p) => p.id === 'conjunto-marsala-perolas' && p.active) ||
      products.find((p) => p.id === 'conjunto-champagne-blush' && p.active) ||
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
    <div className="min-h-[100dvh] flex flex-col bg-[#FAF7F4] text-[#161114]">
      {introVisible && (
        <CinematicIntro
          storeName={settings.storeName}
          instagramHandle={settings.instagramHandle}
          onComplete={() => setIntroVisible(false)}
        />
      )}

      {/* Slim obsidian maison announcement strip */}
      {bannerVisible && settings.announcement && (
        <div className="bg-[#120D10] text-[#E6D6BC] text-[11px] tracking-[0.09em] py-2 px-10 text-center relative border-b border-[#FAF7F4]/10">
          <p className="truncate">{settings.announcement}</p>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Fechar aviso"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#E6D6BC]/70 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header with complete Encantada logo cleanly before Cormorant Garamond wordmark */}
      <Header
        storeName={settings.storeName}
        bagCount={bagCount}
        onOpenBag={() => setBagOpen(true)}
      />

      <main className="flex-1">
        {/* 1. FULL-BLEED COUTURE CAMPAIGN HERO */}
        <HeroSection
          settings={settings}
          spotlightProduct={spotlightProduct}
          onSelectProduct={setSelectedProduct}
        />

        {/* 2. ASYMMETRIC LOOKBOOK CATEGORY GATEWAYS */}
        <section id="categorias" className="max-w-[1360px] mx-auto px-5 md:px-10 pt-20 md:pt-28">
          <div className="reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#B08D57]" aria-hidden="true" />
                <span className="text-[11px] tracking-[0.14em] uppercase text-[#7A6B6E] font-medium">
                  Universo Encantada
                </span>
              </div>
              <h2 className="font-display text-4xl md:text-[50px] font-normal text-[#161114] leading-[1.06]">
                Explore nossas <em className="italic text-[#7A1F3D]">linhas</em>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setCategory('todos');
                document.getElementById('colecao')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group inline-flex items-center gap-2.5 text-[12px] tracking-[0.08em] uppercase font-medium text-[#161114] hover:text-[#7A1F3D] transition-colors cursor-pointer pb-1 border-b border-[#161114]/30 hover:border-[#7A1F3D]"
            >
              <span>Ver toda a coleção</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          {/* Editorial lookbook mosaic: 1 grand vertical + 3 refined portraits */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
            {categories.slice(0, 4).map((tile, idx) => {
              const tileImage =
                tile.imageUrl ||
                products.find((p) => p.category === tile.id)?.imageUrl ||
                FALLBACK_CATEGORY_IMAGES[tile.id] ||
                '/src/assets/images/encantada_campaign_editorial_1798640745128.jpg';
              const spanClass =
                idx === 0
                  ? 'lg:col-span-5 aspect-[3/4] lg:aspect-auto lg:min-h-[540px]'
                  : idx === 1
                  ? 'lg:col-span-3 aspect-[3/4] lg:aspect-auto lg:min-h-[540px]'
                  : idx === 2
                  ? 'lg:col-span-2 aspect-[3/4] lg:aspect-auto lg:min-h-[540px]'
                  : 'lg:col-span-2 aspect-[3/4] lg:aspect-auto lg:min-h-[540px]';
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleSelectEditorialCategory(tile.id)}
                  style={{ transitionDelay: `${idx * 65}ms` }}
                  className={`reveal group relative overflow-hidden bg-[#EDE5DC] border border-[#E3DAD1] text-left cursor-pointer ${spanClass}`}
                >
                  <img
                    src={tileImage}
                    alt={tile.label}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#120D10]/88 via-[#120D10]/22 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] tracking-[0.14em] uppercase text-[#E7CBA0] mb-1">
                        0{idx + 1}
                      </p>
                      <h3
                        className={`font-display font-normal text-[#FAF7F4] leading-[1.1] ${
                          idx === 0 ? 'text-3xl md:text-[34px]' : 'text-2xl'
                        }`}
                      >
                        {tile.label}
                      </h3>
                      {idx <= 1 && (
                        <p className="text-xs text-[#FAF7F4]/80 mt-1.5 line-clamp-2">
                          {tile.subtitle || 'Ver peças desta linha'}
                        </p>
                      )}
                    </div>
                    <span className="w-9 h-9 border border-[#FAF7F4]/35 flex items-center justify-center text-[#FAF7F4] shrink-0 transition-all duration-300 group-hover:bg-[#E7CBA0] group-hover:border-[#E7CBA0] group-hover:text-[#120D10]">
                      <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. HAUTE-LINGERIE CATALOG GRID */}
        <section id="colecao" className="max-w-[1360px] mx-auto px-5 md:px-10 py-22 md:py-28">
          <div className="reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#B08D57]" aria-hidden="true" />
                <span className="text-[11px] tracking-[0.14em] uppercase text-[#7A6B6E] font-medium">
                  Catálogo {settings.instagramHandle}
                </span>
              </div>
              <h2 className="font-display text-4xl md:text-[50px] font-normal text-[#161114] leading-[1.06]">
                Peças em <em className="italic text-[#7A1F3D]">destaque</em>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:flex-none">
                <Search className="w-4 h-4 text-[#7A6B6E] absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.6]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar renda, cetim, body..."
                  className="w-full sm:w-60 pl-10 pr-4 py-2.5 text-[13px] bg-white border border-[#DED4CA] focus:outline-none focus:border-[#7A1F3D] transition-colors"
                />
              </div>
              <select
                aria-label="Ordenar produtos"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'destaques' | 'menor' | 'maior')}
                className="px-4 py-2.5 text-[13px] bg-white border border-[#DED4CA] focus:outline-none focus:border-[#7A1F3D] cursor-pointer"
              >
                <option value="destaques">Destaques</option>
                <option value="menor">Menor preço</option>
                <option value="maior">Maior preço</option>
              </select>
              <button
                type="button"
                onClick={() => setGridCols((c) => (c === 3 ? 4 : 3))}
                title={gridCols === 3 ? 'Alternar para 4 colunas' : 'Alternar para 3 colunas'}
                className="hidden xl:inline-flex items-center gap-1.5 px-4 py-2.5 text-[12px] tracking-[0.04em] text-[#5B5054] bg-white border border-[#DED4CA] hover:border-[#7A1F3D] hover:text-[#7A1F3D] transition-colors cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5 stroke-[1.6]" />
                <span className="tabular-nums">{gridCols} col.</span>
              </button>
            </div>
          </div>

          {/* Editorial hairline underline category tabs */}
          <div className="flex items-center gap-8 overflow-x-auto border-b border-[#E3DAD1] mb-12">
            {[{ id: 'todos', label: 'Todos' }, ...categories].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`pb-4 text-[12px] tracking-[0.07em] uppercase font-medium border-b transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat.id
                    ? 'border-[#7A1F3D] text-[#161114]'
                    : 'border-transparent text-[#7A6B6E] hover:text-[#161114]'
                }`}
              >
                {cat.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCategory('favoritos')}
              className={`pb-4 inline-flex items-center gap-1.5 text-[12px] tracking-[0.07em] uppercase font-medium border-b transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                category === 'favoritos'
                  ? 'border-[#7A1F3D] text-[#161114]'
                  : 'border-transparent text-[#7A6B6E] hover:text-[#161114]'
              }`}
            >
              <Heart className="w-3.5 h-3.5 stroke-[1.6]" />
              <span className="tabular-nums">Favoritos ({favorites.length})</span>
            </button>
          </div>

          {visibleProducts.length === 0 ? (
            <div className="bg-white border border-[#E3DAD1] p-16 text-center space-y-3">
              <p className="font-display text-3xl font-normal text-[#161114]">
                {category === 'favoritos'
                  ? 'Sua lista de favoritos está vazia'
                  : 'Nenhuma peça encontrada'}
              </p>
              <p className="text-sm text-[#685D60]">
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
                className="mt-3 px-6 py-3 text-[12px] tracking-[0.08em] uppercase font-medium text-[#FAF7F4] bg-[#120D10] hover:bg-[#7A1F3D] transition-colors cursor-pointer"
              >
                Ver todas as peças
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${
                gridCols === 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'
              } gap-x-7 gap-y-12`}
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

        {/* 4. OBSIDIAN VELVET MAISON CAMPAIGN (SOBRE & ATACADO) */}
        <section id="sobre" className="cv-auto bg-[#120D10] text-[#FAF7F4] relative overflow-hidden">
          <div
            id="atacado"
            className="relative max-w-[1360px] mx-auto px-5 md:px-10 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch"
          >
            <div className="reveal lg:col-span-5 flex flex-col">
              <div className="p-3 border border-[#D9C3A1]/25 h-full">
                <div className="w-full h-full min-h-[340px] sm:min-h-[420px] overflow-hidden bg-[#1F171B]">
                  <img
                    src="/src/assets/images/encantada_campaign_editorial_1798640745128.jpg"
                    alt="Editorial Maison Encantada — Renda marsala bordada com pérolas e cetim champagne"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.04]"
                  />
                </div>
              </div>
            </div>

            <div className="reveal lg:col-span-7 flex flex-col justify-center space-y-9">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="h-[1px] w-10 bg-[#D9C3A1]" aria-hidden="true" />
                  <span className="text-[11px] tracking-[0.16em] uppercase text-[#E7CBA0] font-normal">
                    Maison Encantada · Atacado &amp; Varejo
                  </span>
                </div>

                <h2 className="font-display text-4xl md:text-[52px] font-normal leading-[1.06] text-[#FAF7F4] text-balance">
                  Moda íntima desenhada para{' '}
                  <em className="italic font-normal text-[#E7CBA0]">encantar</em> em cada
                  momento
                </h2>

                <p className="text-[15px] md:text-[16px] text-[#CFC3BD] leading-[1.72] max-w-xl">
                  Inspirada nas grandes casas internacionais de lingerie, nossa seleção une
                  renda Chantilly macia, cetim toque de seda e caimento impecável. Atendemos
                  clientes no varejo e revendedoras de todo o país com condições exclusivas.
                </p>
              </div>

              <div className="divide-y divide-[#FAF7F4]/12 border-y border-[#FAF7F4]/12">
                <div className="py-5 flex items-baseline gap-6">
                  <span className="font-display text-xl text-[#E7CBA0] tabular-nums shrink-0">
                    01.
                  </span>
                  <div>
                    <p className="font-medium text-[#FAF7F4]">Pedido mínimo flexível</p>
                    <p className="text-sm text-[#BEB2AC] mt-0.5">
                      Condições especiais de atacado a partir de {settings.wholesaleMinQty}{' '}
                      peças, podendo mesclar modelos e tamanhos.
                    </p>
                  </div>
                </div>
                <div className="py-5 flex items-baseline gap-6">
                  <span className="font-display text-xl text-[#E7CBA0] tabular-nums shrink-0">
                    02.
                  </span>
                  <div>
                    <p className="font-medium text-[#FAF7F4]">Grade completa e conforto real</p>
                    <p className="text-sm text-[#BEB2AC] mt-0.5">
                      Modelagens anatômicas do P ao GG com alças reguláveis, forro 100%
                      algodão e acabamento delicado.
                    </p>
                  </div>
                </div>
                <div className="py-5 flex items-baseline gap-6">
                  <span className="font-display text-xl text-[#E7CBA0] tabular-nums shrink-0">
                    03.
                  </span>
                  <div>
                    <p className="font-medium text-[#FAF7F4]">Envio discreto para todo o Brasil</p>
                    <p className="text-sm text-[#BEB2AC] mt-0.5">
                      Embalagem neutra, perfumada e segura com código de rastreio em cada
                      pedido.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <a
                  href={buildWhatsAppDirectUrl(
                    settings.whatsappNumber,
                    'Olá Encantada! Gostaria de receber o catálogo e a tabela de atacado.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 text-[12px] tracking-[0.09em] uppercase font-medium text-[#120D10] bg-[#E7CBA0] hover:bg-[#FAF7F4] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 stroke-[1.6]" />
                  <span>Solicitar tabela de atacado</span>
                </a>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 text-[12px] tracking-[0.09em] uppercase font-medium text-[#FAF7F4] border border-[#FAF7F4]/28 hover:border-[#E7CBA0] hover:text-[#E7CBA0] transition-colors"
                >
                  <Instagram className="w-4 h-4 stroke-[1.6]" />
                  <span>{settings.instagramHandle}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 5. EDITORIAL CLIENT LOOKBOOK */}
        <section id="clientes" className="cv-auto max-w-[1360px] mx-auto px-5 md:px-10 py-20 md:py-28">
          <div className="reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#B08D57]" aria-hidden="true" />
                <span className="text-[11px] tracking-[0.14em] uppercase text-[#7A6B6E] font-medium">
                  Comunidade {settings.instagramHandle}
                </span>
              </div>
              <h2 className="font-display text-4xl md:text-[48px] font-normal text-[#161114] leading-[1.06]">
                A experiência de quem <em className="italic text-[#7A1F3D]">veste</em>
              </h2>
            </div>

            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-[12px] tracking-[0.08em] uppercase font-medium text-[#7A1F3D] hover:text-[#161114] transition-colors"
            >
              <Instagram className="w-4 h-4 stroke-[1.6]" />
              <span className="nav-link-underline">Seguir no Instagram</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {CLIENT_HIGHLIGHTS.map((item, idx) => (
              <figure
                key={item.customerName}
                style={{ transitionDelay: `${idx * 80}ms` }}
                className="reveal group bg-transparent flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#EDE5DC] overflow-hidden border border-[#E3DAD1]">
                  <img
                    src={item.imageUrl}
                    alt={`${item.product} — cliente ${item.customerName}`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                </div>
                <div className="pt-5 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <p className="text-[11px] tracking-[0.1em] uppercase text-[#B08D57] font-medium tabular-nums">
                      Avaliação 5,0 / 5 · Verificada
                    </p>
                    <blockquote className="font-display text-[22px] text-[#161114] leading-[1.35] italic">
                      “{item.quote}”
                    </blockquote>
                  </div>
                  <figcaption className="text-[12px] text-[#685D60] pt-4 border-t border-[#E3DAD1]">
                    <span className="font-semibold text-[#161114]">{item.customerName}</span> ·{' '}
                    {item.city}
                    <br />
                    <span className="text-[#827578]">{item.product}</span>
                  </figcaption>
                </div>
              </figure>
            ))}
          </div>
        </section>

        {/* 6. RESTRAINED SERVICE ASSURANCE STRIP */}
        <section className="cv-auto border-t border-[#E3DAD1] bg-[#F2ECE6]/75">
          <div className="max-w-[1360px] mx-auto px-5 md:px-10 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex items-start gap-3.5">
              <Truck className="w-5 h-5 text-[#7A1F3D] stroke-[1.5] shrink-0 mt-0.5" />
              <div>
                <p className="text-[13px] font-semibold text-[#161114] tracking-[0.02em]">
                  Envio discreto nacional
                </p>
                <p className="text-xs text-[#685D60] mt-1 leading-relaxed">
                  Embalagem neutra e código de rastreio em cada pedido.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Award className="w-5 h-5 text-[#7A1F3D] stroke-[1.5] shrink-0 mt-0.5" />
              <div>
                <p className="text-[13px] font-semibold text-[#161114] tracking-[0.02em]">
                  Acabamento de boutique
                </p>
                <p className="text-xs text-[#685D60] mt-1 leading-relaxed">
                  Rendas macias, cetim fluido e forro 100% algodão.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-[#7A1F3D] stroke-[1.5] shrink-0 mt-0.5" />
              <div>
                <p className="text-[13px] font-semibold text-[#161114] tracking-[0.02em]">
                  Compra protegida
                </p>
                <p className="text-xs text-[#685D60] mt-1 leading-relaxed">
                  Pagamento via Pix, cartão ou direto no atendimento.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <ShoppingBag className="w-5 h-5 text-[#7A1F3D] stroke-[1.5] shrink-0 mt-0.5" />
              <div>
                <p className="text-[13px] font-semibold text-[#161114] tracking-[0.02em]">
                  Atacado &amp; varejo
                </p>
                <p className="text-xs text-[#685D60] mt-1 leading-relaxed">
                  Condições especiais para revendedoras e presentes.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* COUTURE OBSIDIAN FOOTER */}
      <footer className="cv-auto bg-[#120D10] text-[#E8DDD6] border-t border-[#FAF7F4]/10">
        <div className="max-w-[1360px] mx-auto px-5 md:px-10 pt-16 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-14 border-b border-[#FAF7F4]/12">
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <span className="w-11 h-11 rounded-full overflow-hidden bg-[#F972BE] ring-1 ring-[#D9C3A1]/40 flex items-center justify-center shrink-0">
                  <img
                    src="/assets/products/logo-encantada.png"
                    alt={settings.storeName}
                    className="w-full h-full object-cover scale-[1.04]"
                  />
                </span>
                <span className="font-display text-3xl font-normal tracking-[0.04em] text-[#FAF7F4]">
                  {settings.storeName}
                </span>
              </div>
              <p className="text-[13px] text-[#B8ABA5] leading-relaxed max-w-xs">
                {settings.bio}
              </p>
            </div>

            <div className="space-y-3.5 text-[13px]">
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#E7CBA0] font-medium">
                Coleção
              </p>
              <ul className="space-y-2.5 text-[#C7BAB4]">
                {categories.slice(0, 6).map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectEditorialCategory(cat.id)}
                      className="hover:text-[#E7CBA0] transition-colors cursor-pointer"
                    >
                      {cat.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3.5 text-[13px]">
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#E7CBA0] font-medium">
                Encantada
              </p>
              <ul className="space-y-2.5 text-[#C7BAB4]">
                <li>
                  <a href="#categorias" className="hover:text-[#E7CBA0] transition-colors">
                    Linhas
                  </a>
                </li>
                <li>
                  <a href="#atacado" className="hover:text-[#E7CBA0] transition-colors">
                    Atacado e revenda
                  </a>
                </li>
                <li>
                  <a href="#sobre" className="hover:text-[#E7CBA0] transition-colors">
                    Sobre a marca
                  </a>
                </li>
                <li>
                  <a href="#clientes" className="hover:text-[#E7CBA0] transition-colors">
                    Clientes reais
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3.5 text-[13px]">
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#E7CBA0] font-medium">
                Atendimento
              </p>
              <ul className="space-y-2.5 text-[#C7BAB4]">
                <li>
                  <a
                    href={buildWhatsAppDirectUrl(
                      settings.whatsappNumber,
                      'Olá Encantada! Gostaria de fazer um pedido.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#E7CBA0] transition-colors"
                  >
                    {settings.whatsappDisplay
                      ? `WhatsApp: ${settings.whatsappDisplay}`
                      : 'Atendimento via WhatsApp'}
                  </a>
                </li>
                <li>
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#E7CBA0] transition-colors"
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
                      className="hover:text-[#E7CBA0] transition-colors"
                    >
                      Loja parceira
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col items-center gap-3 text-center">
            <p className="text-xs text-[#9E908A]">{settings.footerNote}</p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              {/* Admin panel access centered cleanly at the bottom of the footer */}
              <button
                type="button"
                onClick={handleOpenAdmin}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-[12px] tracking-[0.04em] text-[#C7BAB4] hover:text-[#E7CBA0] transition-colors border border-[#FAF7F4]/12 hover:border-[#E7CBA0]/40 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Painel Admin</span>
              </button>
              <button
                type="button"
                onClick={() => setIntroVisible(true)}
                className="inline-flex items-center px-3 py-1.5 text-[11px] tracking-[0.08em] uppercase text-[#9E908A] hover:text-[#E7CBA0] transition-colors cursor-pointer"
              >
                Rever intro
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Couture toast confirmation */}
      {toast && (
        <div className="fixed top-22 right-5 z-40 animate-fade-up bg-[#120D10] text-[#FAF7F4] border border-[#D9C3A1]/30 text-[13px] px-5 py-3 shadow-[0_14px_36px_rgba(18,13,16,0.34)] flex items-center gap-4">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setBagOpen(true);
            }}
            className="text-[11px] tracking-[0.08em] uppercase font-medium text-[#E7CBA0] hover:text-white cursor-pointer whitespace-nowrap"
          >
            Ver sacola
          </button>
        </div>
      )}

      <FloatingWidgets settings={settings} />

      <Suspense fallback={null}>
        {selectedProduct && (
          <ProductModal
            product={selectedProduct}
            categories={categories}
            onClose={() => setSelectedProduct(null)}
            onAddToBag={handleAddToBag}
          />
        )}

        {bagOpen && (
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
        )}

        {adminLoginOpen && (
          <AdminLoginModal
            open={adminLoginOpen}
            onClose={() => setAdminLoginOpen(false)}
            onSuccess={handleAdminLoginSuccess}
          />
        )}

        {adminPanelOpen && (
          <AdminPanel
            open={adminPanelOpen}
            token={adminToken}
            adminEmail={adminEmail || 'admin@x.com'}
            onClose={() => setAdminPanelOpen(false)}
            onLogout={handleAdminLogout}
            onDataChanged={loadStore}
          />
        )}
      </Suspense>
    </div>
  );
}
