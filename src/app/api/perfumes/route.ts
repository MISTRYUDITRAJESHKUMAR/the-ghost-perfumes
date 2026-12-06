import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializePerfume } from "@/lib/serializers";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") || "").trim().toLowerCase();
  const family = (sp.get("family") || "").trim();
  const concentration = (sp.get("concentration") || "").trim();
  const gender = (sp.get("gender") || "").trim();
  const projection = (sp.get("projection") || "").trim();
  const note = (sp.get("note") || "").trim().toLowerCase();
  const maxPrice = Number(sp.get("maxPrice") || 0);
  const inStockOnly = sp.get("inStock") === "true";
  const featuredOnly = sp.get("featured") === "true";
  const sort = sp.get("sort") || "featured";

  const rows = await prisma.perfume.findMany({
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  let list = rows.map(serializePerfume);

  if (q) {
    list = list.filter((p) => {
      const hay = [
        p.name,
        p.house,
        p.subtitle,
        p.description,
        p.family,
        ...p.topNotes,
        ...p.heartNotes,
        ...p.baseNotes,
        ...p.accords.map((a) => a.name),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  if (family && family !== "All") {
    const families = family.split(",").map((f) => f.trim().toLowerCase());
    list = list.filter((p) => families.includes(p.family.toLowerCase()));
  }
  if (concentration && concentration !== "All") {
    list = list.filter((p) => p.concentration.toLowerCase() === concentration.toLowerCase());
  }
  if (gender && gender !== "All") {
    list = list.filter((p) => p.gender.toLowerCase() === gender.toLowerCase());
  }
  if (projection && projection !== "All") {
    list = list.filter((p) => p.projection.toLowerCase() === projection.toLowerCase());
  }
  if (note) {
    list = list.filter((p) =>
      [...p.topNotes, ...p.heartNotes, ...p.baseNotes].some((n) =>
        n.toLowerCase().includes(note)
      )
    );
  }
  if (maxPrice > 0) {
    list = list.filter((p) => p.priceInr <= maxPrice);
  }
  if (inStockOnly) {
    list = list.filter((p) => p.inStock && p.stockCount > 0);
  }
  if (featuredOnly) {
    list = list.filter((p) => p.featured);
  }

  if (sort === "price-asc") {
    list.sort((a, b) => a.priceInr - b.priceInr);
  } else if (sort === "price-desc") {
    list.sort((a, b) => b.priceInr - a.priceInr);
  } else if (sort === "name") {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }

  return NextResponse.json({ perfumes: list, total: list.length });
}
