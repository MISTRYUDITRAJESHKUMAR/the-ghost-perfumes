import { Perfume, PageContent, Order } from "@prisma/client";
import { OrderDTO, PageContentDTO, PerfumeDTO } from "./types";

function safeParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeMediaUrl(url: string): string {
  if (!url) return url;
  if (url.startsWith("/uploads/")) {
    return `/api/media/uploads/${url.slice("/uploads/".length)}`;
  }
  if (url.startsWith("/models/") && url !== "/models/SCENT-OF-DEATH-bottle-3D.glb") {
    return `/api/media/models/${url.slice("/models/".length)}`;
  }
  return url;
}

export function serializePerfume(p: Perfume): PerfumeDTO {
  const rawImages = safeParse<string[]>((p as Perfume & { imagesJson?: string }).imagesJson || "[]", []);
  const normalizedImages = rawImages.map(normalizeMediaUrl).filter(Boolean);
  const normalizedCover = normalizeMediaUrl(p.imageUrl) || normalizedImages[0] || "";
  const gallery =
    normalizedImages.length > 0
      ? normalizedImages
      : normalizedCover
        ? [normalizedCover]
        : [];

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    house: p.house,
    subtitle: p.subtitle,
    description: p.description,
    priceInr: p.priceInr,
    sizes: safeParse(p.sizesJson, [{ ml: 50, priceInr: p.priceInr }]),
    concentration: p.concentration,
    gender: p.gender,
    family: p.family,
    projection: p.projection,
    longevity: p.longevity,
    imageUrl: normalizedCover,
    images: gallery,
    modelUrl:
      p.modelUrl !== undefined && p.modelUrl !== null
        ? normalizeMediaUrl(p.modelUrl)
        : "/models/SCENT-OF-DEATH-bottle-3D.glb",
    bottleShape: (p.bottleShape as PerfumeDTO["bottleShape"]) || "tall",
    liquidHex: p.liquidHex,
    capStyle: (p.capStyle as PerfumeDTO["capStyle"]) || "gold",
    topNotes: safeParse(p.topNotesJson, []),
    heartNotes: safeParse(p.heartNotesJson, []),
    baseNotes: safeParse(p.baseNotesJson, []),
    accords: safeParse(p.accordsJson, []),
    inStock: p.inStock,
    stockCount: p.stockCount,
    featured: p.featured,
  };
}

export function serializePage(page: PageContent): PageContentDTO {
  return {
    id: page.id,
    pageKey: page.pageKey,
    navLabel: page.navLabel,
    title: page.title,
    eyebrow: page.eyebrow,
    headline: page.headline,
    subheadline: page.subheadline,
    slogan: page.slogan,
    bodyText: page.bodyText,
    heroImageUrl: normalizeMediaUrl(page.heroImageUrl),
    secondaryImageUrl: normalizeMediaUrl(page.secondaryImageUrl),
    ctaText: page.ctaText,
    ctaLink: page.ctaLink,
    announcementText: page.announcementText,
    featuredSlugs: safeParse(page.featuredSlugsJson, []),
    extra: safeParse(page.extraJson, {}),
    updatedAt: page.updatedAt.toISOString(),
  };
}

export function serializeOrder(o: Order): OrderDTO {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    customerEmail: o.customerEmail,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    shippingAddress: o.shippingAddress,
    whatsappTarget: o.whatsappTarget,
    subtotalInr: o.subtotalInr,
    totalInr: o.totalInr,
    noReturnAccepted: o.noReturnAccepted,
    paymentStatus: o.paymentStatus,
    trackingStage: o.trackingStage,
    estimatedDelivery: o.estimatedDelivery,
    trackingNote: o.trackingNote,
    items: safeParse(o.itemsJson, []),
    timeline: safeParse(o.timelineJson, []),
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
  };
}
