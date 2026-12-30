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
    id: 'bunda-rica',
    label: 'Bunda Rica',
    subtitle: 'Babados em renda e laços de cetim',
    imageUrl: '/assets/products/bunda-rica-vermelho-laco.jpg',
  },
  {
    id: 'tematicos',
    label: 'Temáticos',
    subtitle: 'Brasil, Natal, futebol e personagens',
    imageUrl: '/assets/products/bunda-rica-brasil.jpg',
  },
  {
    id: 'calcinhas',
    label: 'Calcinhas',
    subtitle: 'Avulsas e kits no atacado',
    imageUrl: '/assets/products/calcinhas-rosa-cetim.jpg',
  },
  {
    id: 'bolsas',
    label: 'Bolsas & Estojos',
    subtitle: 'Estojos, nécessaires e lembrancinhas',
    imageUrl: '/assets/products/bolsa-moranguinho.jpg',
  },
  {
    id: 'lacos',
    label: 'Laços & Tiaras',
    subtitle: 'Acessórios delicados feitos à mão',
    imageUrl: '/assets/products/laco-rose-perolas.jpg',
  },
];

export const CATEGORIES: CategoryInfo[] = [
  { id: 'todos', label: 'Todos' },
  ...DEFAULT_CATEGORIES.map(({ id, label }) => ({ id, label })),
];

export const GALLERY_PRESETS: { url: string; label: string }[] = [
  { url: '/assets/products/bunda-rica-melancia.jpg', label: 'Bunda Rica Melancia' },
  { url: '/assets/products/bunda-rica-brasil.jpg', label: 'Bunda Rica Brasil' },
  { url: '/assets/products/bunda-rica-rosa-bebe.jpg', label: 'Bunda Rica Rosa Bebê' },
  { url: '/assets/products/bunda-rica-rose-laco.jpg', label: 'Bunda Rica Rosé com Laço' },
  { url: '/assets/products/bunda-rica-vermelho-laco.jpg', label: 'Bunda Rica Vermelho' },
  { url: '/assets/products/bunda-rica-vermelho-luxo.jpg', label: 'Bunda Rica Vermelho Luxo' },
  { url: '/assets/products/bunda-rica-morango-vermelho.jpg', label: 'Bunda Rica Morango Vermelho' },
  { url: '/assets/products/bunda-rica-morango-branco.jpg', label: 'Bunda Rica Morango Branco' },
  { url: '/assets/products/bunda-rica-copa-verde.jpg', label: 'Bunda Rica Copa Verde' },
  { url: '/assets/products/bebe-meu-primeiro-natal.jpg', label: 'Modelo Meu Primeiro Natal' },
  { url: '/assets/products/conjunto-meu-primeiro-natal.jpg', label: 'Conjunto Meu Primeiro Natal' },
  { url: '/assets/products/conjunto-dragon-ball.jpg', label: 'Conjunto Dragon Ball' },
  { url: '/assets/products/conjunto-brasil-saia-azul.jpg', label: 'Conjunto Brasil Saia Azul' },
  { url: '/assets/products/kit-brasil-personalizado.jpg', label: 'Kit Brasil Personalizado' },
  { url: '/assets/products/conjunto-futebol-santos.jpg', label: 'Conjunto Futebol Personalizado' },
  { url: '/assets/products/calcinhas-atacado.jpg', label: 'Kit Calcinhas Atacado' },
  { url: '/assets/products/calcinhas-rosa-cetim.jpg', label: 'Calcinhas Rosa Cetim' },
  { url: '/assets/products/bolsa-moranguinho.jpg', label: 'Bolsas Moranguinho' },
  { url: '/assets/products/estojo-personalizado.jpg', label: 'Estojos Personalizados' },
  { url: '/assets/products/necessaire-professores.jpg', label: 'Nécessaires Personalizadas' },
  { url: '/assets/products/enfeite-cabelo-lilas.jpg', label: 'Enfeite de Cabelo Lilás' },
  { url: '/assets/products/tiara-borboletas.jpg', label: 'Tiara Borboletas' },
  { url: '/assets/products/laco-rose-perolas.jpg', label: 'Laço Rosé Pérolas' },
  { url: '/assets/products/atelie-costura.jpg', label: 'Ateliê Isa Baby' },
];
