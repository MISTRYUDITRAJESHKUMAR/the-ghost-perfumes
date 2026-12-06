import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializePerfume } from "@/lib/serializers";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET() {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json({ error: "Forbidden: Owner email required." }, { status: 403 });
  }
  const rows = await prisma.perfume.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ perfumes: rows.map(serializePerfume) });
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json({ error: "Forbidden: Owner email required." }, { status: 403 });
  }

  const body = await req.json();
  const name = String(body.name || "").trim();
  if (!name) {
    return NextResponse.json({ error: "Perfume name is required." }, { status: 400 });
  }

  let slug = slugify(String(body.slug || name));
  const exists = await prisma.perfume.findUnique({ where: { slug } });
  if (exists) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  const priceInr = Math.max(100, Number(body.priceInr || 550));
  const sizes = Array.isArray(body.sizes) && body.sizes.length > 0
    ? body.sizes
    : [{ ml: 50, priceInr }];

  const rawImages = Array.isArray(body.images)
    ? body.images.map(String).map((s: string) => s.trim()).filter(Boolean)
    : [];
  const coverImage = String(body.imageUrl || "").trim() || rawImages[0] || "/images/atelier-hero.svg";
  const finalImages = rawImages.length > 0 ? rawImages : [coverImage];

  const created = await prisma.perfume.create({
    data: {
      slug,
      name,
      house: String(body.house || "The Ghost Perfumes"),
      subtitle: String(body.subtitle || "Artisanal Extrait de Parfum"),
      description: String(body.description || "Small-batch signature fragrance."),
      priceInr,
      sizesJson: JSON.stringify(sizes),
      concentration: String(body.concentration || "Extrait de Parfum"),
      gender: String(body.gender || "Unisex"),
      family: String(body.family || "Oud & Amber"),
      projection: String(body.projection || "Strong"),
      longevity: String(body.longevity || "10+ Hours"),
      imageUrl: coverImage,
      imagesJson: JSON.stringify(finalImages),
      modelUrl:
        typeof body.modelUrl === "string"
          ? body.modelUrl
          : "/models/SCENT-OF-DEATH-bottle-3D.glb",
      bottleShape: String(body.bottleShape || "tall"),
      liquidHex: String(body.liquidHex || "#BFA15E"),
      capStyle: String(body.capStyle || "gold"),
      topNotesJson: JSON.stringify(Array.isArray(body.topNotes) ? body.topNotes : ["Bergamot", "Saffron"]),
      heartNotesJson: JSON.stringify(Array.isArray(body.heartNotes) ? body.heartNotes : ["Oud", "Rose"]),
      baseNotesJson: JSON.stringify(Array.isArray(body.baseNotes) ? body.baseNotes : ["Ambergris", "Musk"]),
      accordsJson: JSON.stringify(
        Array.isArray(body.accords)
          ? body.accords
          : [
              { name: "Amber", strength: 90 },
              { name: "Woody", strength: 82 },
              { name: "Spicy", strength: 74 },
            ]
      ),
      inStock: body.inStock !== false,
      stockCount: Number(body.stockCount ?? 25),
      featured: Boolean(body.featured),
    },
  });

  return NextResponse.json({ perfume: serializePerfume(created) }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json({ error: "Forbidden: Owner email required." }, { status: 403 });
  }

  const body = await req.json();
  const id = String(body.id || "");
  if (!id) {
    return NextResponse.json({ error: "Perfume ID is required." }, { status: 400 });
  }

  const bodyImages = Array.isArray(body.images)
    ? body.images.map(String).map((s: string) => s.trim()).filter(Boolean)
    : undefined;
  const resolvedImageUrl =
    typeof body.imageUrl === "string" && body.imageUrl.trim()
      ? body.imageUrl.trim()
      : bodyImages && bodyImages.length > 0
        ? bodyImages[0]
        : undefined;

  const updated = await prisma.perfume.update({
    where: { id },
    data: {
      name: typeof body.name === "string" ? body.name : undefined,
      house: typeof body.house === "string" ? body.house : undefined,
      subtitle: typeof body.subtitle === "string" ? body.subtitle : undefined,
      description: typeof body.description === "string" ? body.description : undefined,
      priceInr: typeof body.priceInr === "number" ? body.priceInr : undefined,
      sizesJson: Array.isArray(body.sizes) ? JSON.stringify(body.sizes) : undefined,
      concentration: typeof body.concentration === "string" ? body.concentration : undefined,
      gender: typeof body.gender === "string" ? body.gender : undefined,
      family: typeof body.family === "string" ? body.family : undefined,
      projection: typeof body.projection === "string" ? body.projection : undefined,
      longevity: typeof body.longevity === "string" ? body.longevity : undefined,
      imageUrl: resolvedImageUrl,
      imagesJson: bodyImages ? JSON.stringify(bodyImages) : undefined,
      modelUrl: typeof body.modelUrl === "string" ? body.modelUrl : undefined,
      bottleShape: typeof body.bottleShape === "string" ? body.bottleShape : undefined,
      liquidHex: typeof body.liquidHex === "string" ? body.liquidHex : undefined,
      capStyle: typeof body.capStyle === "string" ? body.capStyle : undefined,
      topNotesJson: Array.isArray(body.topNotes) ? JSON.stringify(body.topNotes) : undefined,
      heartNotesJson: Array.isArray(body.heartNotes) ? JSON.stringify(body.heartNotes) : undefined,
      baseNotesJson: Array.isArray(body.baseNotes) ? JSON.stringify(body.baseNotes) : undefined,
      accordsJson: Array.isArray(body.accords) ? JSON.stringify(body.accords) : undefined,
      inStock: typeof body.inStock === "boolean" ? body.inStock : undefined,
      stockCount: typeof body.stockCount === "number" ? body.stockCount : undefined,
      featured: typeof body.featured === "boolean" ? body.featured : undefined,
    },
  });

  return NextResponse.json({ perfume: serializePerfume(updated) });
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json({ error: "Forbidden: Owner email required." }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Perfume ID is required." }, { status: 400 });
  }
  await prisma.perfume.delete({ where: { id } });
  return NextResponse.json({ deleted: true, id });
}
