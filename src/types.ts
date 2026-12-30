export type ProductCategory = string;

export interface StoreCategory {
  id: string;
  label: string;
  subtitle?: string;
  imageUrl?: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  priceRetail: number;
  priceWholesale: number;
  minWholesaleQty: number;
  imageUrl: string;
  videoUrl?: string;
  sizes: string[];
  badge?: string;
  stock: number;
  allowPersonalization: boolean;
  featured: boolean;
  active: boolean;
  updatedAt: string;
}

export interface StoreSettings {
  storeName: string;
  instagramHandle: string;
  instagramUrl: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  shopeeUrl: string;
  bio: string;
  heroTitle: string;
  heroSubtitle: string;
  announcement: string;
  cityState: string;
  wholesaleMinQty: number;
  postsCount: string;
  followersCount: string;
  footerNote: string;
  updatedAt: string;
}

export type OrderStatus = 'pendente' | 'producao' | 'enviado' | 'concluido' | 'cancelado';

export type PaymentMethod = 'pix' | 'cartao' | 'dinheiro' | 'debito' | 'credito' | 'whatsapp';

export interface OrderItem {
  productId: string;
  productName: string;
  imageUrl: string;
  size: string;
  quantity: number;
  mode: 'varejo' | 'atacado';
  unitPrice: number;
  personalization?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  origin?: 'site' | 'pdv';
  customerName: string;
  customerPhone: string;
  customerCity: string;
  customerAddress: string;
  customerCep: string;
  paymentMethod: PaymentMethod;
  notes: string;
  items: OrderItem[];
  itemsCount: number;
  subtotal?: number;
  discount?: number;
  amountPaid?: number;
  change?: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  productName: string;
  imageUrl: string;
  size: string;
  quantity: number;
  mode: 'varejo' | 'atacado';
  priceRetail: number;
  priceWholesale: number;
  minWholesaleQty: number;
  unitPrice: number;
  personalization?: string;
}

export interface CategoryInfo {
  id: ProductCategory | 'todos';
  label: string;
}

export const DEFAULT_CATEGORIES: StoreCategory[] = [
  {
    id: 'conjuntos',
    label: 'Conjuntos em Renda',
    subtitle: 'Renda Chantilly e acabamento delicado',
    imageUrl: '/src/assets/images/encantada_noir_collection_1798640746738.jpg',
  },
  {
    id: 'linha-noite',
    label: 'Linha Noite & Cetim',
    subtitle: 'Camisolas, robes e toque de seda',
    imageUrl: '/src/assets/images/encantada_ivory_bridal_1798640745469.jpg',
  },
  {
    id: 'bodies',
    label: 'Bodies & Corsets',
    subtitle: 'Silhueta estruturada e presença atemporal',
    imageUrl: '/src/assets/images/encantada_body_renda_1798640122211.jpg',
  },
  {
    id: 'calcinhas',
    label: 'Calcinhas & Kits',
    subtitle: 'Conforto diário e caixas presenteáveis',
    imageUrl: '/src/assets/images/encantada_kit_calcinhas_1798640121840.jpg',
  },
  {
    id: 'especiais',
    label: 'Edição Couture',
    subtitle: 'Marsala bordado, pérolas e detalhes nobres',
    imageUrl: '/src/assets/images/encantada_campaign_editorial_1798640745128.jpg',
  },
];

export const CATEGORIES: CategoryInfo[] = [
  { id: 'todos', label: 'Todos' },
  ...DEFAULT_CATEGORIES.map(({ id, label }) => ({ id, label })),
];

export const GALLERY_PRESETS: { url: string; label: string }[] = [
  {
    url: '/src/assets/images/encantada_campaign_hero_1798640744803.jpg',
    label: 'Campanha Maison Chantilly',
  },
  {
    url: '/src/assets/images/encantada_campaign_editorial_1798640745128.jpg',
    label: 'Editorial Marsala & Pérolas',
  },
  {
    url: '/src/assets/images/encantada_noir_collection_1798640746738.jpg',
    label: 'Coleção Noir Chantilly',
  },
  {
    url: '/src/assets/images/encantada_ivory_bridal_1798640745469.jpg',
    label: 'Camisola Ivory Bridal',
  },
  {
    url: '/src/assets/images/encantada_hero_lingerie_1798640120702.jpg',
    label: 'Conjunto Champagne Blush',
  },
  {
    url: '/src/assets/images/encantada_conjunto_renda_preto_1798640123284.jpg',
    label: 'Conjunto Noir Renda & Laços',
  },
  {
    url: '/src/assets/images/encantada_conjunto_vinho_1798640122157.jpg',
    label: 'Conjunto Marsala Bordado',
  },
  {
    url: '/src/assets/images/encantada_linha_noite_cetim_1798640121829.jpg',
    label: 'Short Doll & Robe Cetim',
  },
  {
    url: '/src/assets/images/encantada_body_renda_1798640122211.jpg',
    label: 'Body Renda Rosé Antigo',
  },
  {
    url: '/src/assets/images/encantada_kit_calcinhas_1798640121840.jpg',
    label: 'Kit Trio Calcinhas Luxe',
  },
  {
    url: '/assets/products/logo-encantada.png',
    label: 'Logotipo Oficial Encantada',
  },
];
