import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializePerfume } from "@/lib/serializers";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ items: [] });
  }
  const rows = await prisma.wishlistItem.findMany({
    where: { userId: session.id },
    include: { perfume: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({
    items: rows.map((r) => serializePerfume(r.perfume)),
    perfumeIds: rows.map((r) => r.perfumeId),
  });
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Please sign in to save fragrances." }, { status: 401 });
  }
  const body = await req.json();
  const perfumeId = String(body.perfumeId || "");
  if (!perfumeId) {
    return NextResponse.json({ error: "Perfume ID required" }, { status: 400 });
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_perfumeId: { userId: session.id, perfumeId } },
  });
  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
  } else {
    await prisma.wishlistItem.create({
      data: { userId: session.id, perfumeId },
    });
  }
  return GET();
}
