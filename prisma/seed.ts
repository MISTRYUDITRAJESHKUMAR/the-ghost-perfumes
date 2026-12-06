import crypto from "crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export async function seedDatabase() {
  const rawAdmins =
    process.env.ADMIN_EMAILS ||
    process.env.ADMIN_EMAIL ||
    "uditrmistry@gmail.com,theghostperfumes@gmail.com";
  const adminEmails = rawAdmins
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const adminPass = process.env.ADMIN_SEED_PASSWORD || "ghost@123";

  // Remove legacy default owner seed if present
  await prisma.user.deleteMany({
    where: { email: "owner@theghostperfumes.com" },
  });

  for (const adminEmail of adminEmails) {
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        passwordHash: hashPassword(adminPass),
      },
      create: {
        email: adminEmail,
        name: "The Ghost Perfumes Owner",
        phone: "7874848643",
        address: "The Ghost Perfumes Flagship Atelier, India",
        passwordHash: hashPassword(adminPass),
      },
    });
  }

  const pages = [
    {
      pageKey: "home",
      navLabel: "Home",
      title: "The Ghost Perfumes | Haute Olfactory Atelier",
      eyebrow: "HAUTE PARFUMERIE • EST. 2026",
      headline: "Scents That Linger Like Memory.",
      subheadline:
        "Crafted in small nocturnal batches with rare oud, burnished amber, and cold-pressed botanicals. Inspect every flacon in full 3D and experience its six-hour drydown.",
      slogan: "UNSEEN PRESENCE. UNFORGETTABLE TRAIL.",
      bodyText:
        "Every bottle from The Ghost Perfumes is composed as an architectural silence—opening crisp on skin, unfolding through smoky heart resins, and anchoring into an unmistakable six-hour signature.",
      heroImageUrl: "/images/atelier-hero.svg",
      secondaryImageUrl: "/images/flacon-craft.svg",
      ctaText: "Explore 3D Collection",
      ctaLink: "/collection",
      announcementText:
        "Complimentary Artisan Decant Vial on Orders Above ₹4,999 • Direct WhatsApp Concierge: 7874848643 / 7046626097 • Final Sale Policy Applies",
      featuredSlugsJson: JSON.stringify([]),
      extraJson: JSON.stringify({
        statOneLabel: "Extrait Oil Concentration",
        statOneValue: "32%",
        statTwoLabel: "Skin Longevity",
        statTwoValue: "12+ Hrs",
        statThreeLabel: "Maceration Cycle",
        statThreeValue: "90 Days",
      }),
    },
    {
      pageKey: "collection",
      navLabel: "Collection",
      title: "Collection | The Ghost Perfumes",
      eyebrow: "THE VAULT • 3D INTERACTIVE CATALOG",
      headline: "The Curated Fragrance Vault.",
      subheadline:
        "Filter by accord, note pyramid, concentration, projection, or price. Rotate every flacon in 3D before ordering directly on WhatsApp.",
      slogan: "ARTISANAL SIGNATURES. ZERO COMPROMISE.",
      bodyText:
        "Each bottle added by our Atelier is inspected, sealed, and dispatched directly to your door via our WhatsApp concierge.",
      heroImageUrl: "/images/vault-banner.svg",
      secondaryImageUrl: "/images/flacon-craft.svg",
      ctaText: "Open Drydown Lab",
      ctaLink: "/drydown",
      announcementText: "Live Stock Updated Directly by Atelier Admin",
      featuredSlugsJson: JSON.stringify([]),
      extraJson: JSON.stringify({
        filterTip: "Select multiple accords or type any single note like birch, saffron, or bergamot.",
      }),
    },
    {
      pageKey: "drydown",
      navLabel: "Drydown Lab",
      title: "Drydown 6-Hour Scent Simulator | The Ghost Perfumes",
      eyebrow: "INTERACTIVE OLFACTORY TIMELINE",
      headline: "Spray & Witness Six Hours on Skin.",
      subheadline:
        "Do not buy a perfume for its first thirty seconds. Press the atomizer, advance the six-hour clock, and read how top, heart, and base notes evolve.",
      slogan: "FROM FIRST BURST TO SKIN SCENT.",
      bodyText:
        "Our Drydown simulator models real evaporation curves across five distinct stages—First burst, Settling, Heart, Dry-down, and Skin scent—for our three benchmark fragrances.",
      heroImageUrl: "/images/drydown-banner.svg",
      secondaryImageUrl: "/images/atelier-hero.svg",
      ctaText: "Shop Featured Scents",
      ctaLink: "/collection",
      announcementText: "Interactive 360-Minute Evaporation Engine",
      featuredSlugsJson: JSON.stringify([]),
      extraJson: JSON.stringify({
        labNote: "Toggle Slow (2m/s), Normal (6m/s), or Fast (20m/s), or drag the slider to inspect any minute.",
      }),
    },
    {
      pageKey: "maison",
      navLabel: "Maison",
      title: "Maison & Live Atelier Notes | The Ghost Perfumes",
      eyebrow: "THE HOUSE • LIVE ADMIN DISPATCH",
      headline: "Architecture in Glass, Gold & Resin.",
      subheadline:
        "A living chronicle of our maceration batches, raw ingredient harvests, and direct announcements synchronized in real time from our Atelier Admin.",
      slogan: "CRAFTED IN SHADOW. WORN IN LIGHT.",
      bodyText:
        "We reject mass-market dilution. Every batch rests for ninety days in temperature-controlled obsidian vessels before hand-bottling. Below, our Master Perfumer posts live batch releases, note updates, and private trunk show dispatches.",
      heroImageUrl: "/images/flacon-craft.svg",
      secondaryImageUrl: "/images/atelier-hero.svg",
      ctaText: "Discover Our Perfumes",
      ctaLink: "/collection",
      announcementText:
        "Live Atelier Batch Updates & Direct WhatsApp Concierge Active.",
      featuredSlugsJson: JSON.stringify([]),
      extraJson: JSON.stringify({
        liveBulletinTitle: "Live Atelier Dispatch (Updated by Admin)",
        liveBulletinBody:
          "Welcome to The Ghost Perfumes. New custom fragrances added from the Owner Admin Portal appear live across the collection.",
        craftPillar1: "32% Pure Extrait Oils",
        craftPillar2: "90-Day Dark Maceration",
        craftPillar3: "Zero Artificial Dye",
      }),
    },
    {
      pageKey: "atelier",
      navLabel: "Atelier",
      title: "Atelier Concierge & Policy | The Ghost Perfumes",
      eyebrow: "PRIVATE CONCIERGE • WHATSAPP DIRECT",
      headline: "Bespoke Ordering & Concierge Care.",
      subheadline:
        "Every order generates a verifiable digital bill file and connects you directly with our dedicated WhatsApp concierge team for instant payment and live tracking.",
      slogan: "DIRECT FROM PERFUMER TO YOUR WRIST.",
      bodyText:
        "Need guidance selecting a signature scent? Message our fragrance specialists on WhatsApp at 7874848643 or 7046626097. Please note that due to hygiene and artisanal batch integrity, all perfume purchases are final with no returns permitted once paid.",
      heroImageUrl: "/images/atelier-hero.svg",
      secondaryImageUrl: "/images/vault-banner.svg",
      ctaText: "View Your Orders",
      ctaLink: "/orders",
      announcementText: "WhatsApp Order Desk Open Daily • 10:00 AM – 10:00 PM IST",
      featuredSlugsJson: JSON.stringify([]),
      extraJson: JSON.stringify({
        whatsapp1: "7874848643",
        whatsapp2: "7046626097",
        studioHours: "Mon–Sun, 10:00 AM – 10:00 PM IST",
        returnPolicy: "Strictly No Returns Allowed After Payment (Final Sale for Fragrance Authenticity & Hygiene).",
      }),
    },
  ];

  for (const page of pages) {
    await prisma.pageContent.upsert({
      where: { pageKey: page.pageKey },
      update: {},
      create: page,
    });
  }
}

seedDatabase()
  .then(async () => {
    console.log("Database seeded successfully for THE GHOST PERFUMES (0 sample perfumes — Owner adds catalog).");
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("Seed error:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
