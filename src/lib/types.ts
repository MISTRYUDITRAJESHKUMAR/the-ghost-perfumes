export interface PerfumeSize {
  ml: number;
  priceInr: number;
}

export interface AccordItem {
  name: string;
  strength: number;
}

export interface PerfumeDTO {
  id: string;
  slug: string;
  name: string;
  house: string;
  subtitle: string;
  description: string;
  priceInr: number;
  sizes: PerfumeSize[];
  concentration: string;
  gender: string;
  family: string;
  projection: string;
  longevity: string;
  imageUrl: string;
  images: string[];
  modelUrl: string;
  bottleShape: "tall" | "short" | "rounded" | "obelisk";
  liquidHex: string;
  capStyle: "gold" | "silver" | "black";
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  accords: AccordItem[];
  inStock: boolean;
  stockCount: number;
  featured: boolean;
}

export interface PageContentDTO {
  id: string;
  pageKey: string;
  navLabel: string;
  title: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  slogan: string;
  bodyText: string;
  heroImageUrl: string;
  secondaryImageUrl: string;
  ctaText: string;
  ctaLink: string;
  announcementText: string;
  featuredSlugs: string[];
  extra: Record<string, string>;
  updatedAt: string;
}

export interface OrderItemDTO {
  perfumeId: string;
  slug: string;
  name: string;
  sizeMl: number;
  quantity: number;
  unitPriceInr: number;
  lineTotalInr: number;
}

export interface OrderTimelineEvent {
  stage: string;
  timestamp: string;
  note: string;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  whatsappTarget: string;
  subtotalInr: number;
  totalInr: number;
  noReturnAccepted: boolean;
  paymentStatus: string;
  trackingStage: string;
  estimatedDelivery: string;
  trackingNote: string;
  items: OrderItemDTO[];
  timeline: OrderTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}
