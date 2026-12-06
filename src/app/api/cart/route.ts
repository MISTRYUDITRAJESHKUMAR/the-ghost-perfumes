import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializePerfume } from "@/lib/serializers";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const items = await prisma.cartItem.findMany({
    where: { userId: session.id },
    include: { perfume: true },
    orderBy: { updatedAt: "desc" },
  });

  const serialized = items.map((item) => ({
    id: item.id,
    perfumeId: item.perfumeId,
    sizeMl: item.sizeMl,
    quantity: item.quantity,
    unitPriceInr: item.unitPriceInr,
    lineTotalInr: item.unitPriceInr * item.quantity,
    perfume: serializePerfume(item.perfume),
  }));

  const subtotalInr = serialized.reduce((sum, i) => sum + i.lineTotalInr, 0);
  const count = serialized.reduce((sum, i) => sum + i.quantity, 0);

  return NextResponse.json({ items: serialized, subtotalInr, count });
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in or register to add perfumes to your bag." },
      { status: 401 }
    );
  }

  const body = await req.json();
  const perfumeId = String(body.perfumeId || "");
  const requestedSize = Number(body.sizeMl || 0);
  const quantity = Math.max(1, Math.min(20, Number(body.quantity || 1)));

  const perfume = await prisma.perfume.findUnique({ where: { id: perfumeId } });
  if (!perfume || !perfume.inStock || perfume.stockCount <= 0) {
    return NextResponse.json({ error: "Perfume unavailable or out of stock." }, { status: 404 });
  }

  const dto = serializePerfume(perfume);
  const chosenSize =
    dto.sizes.find((s) => s.ml === requestedSize) ||
    dto.sizes[dto.sizes.length - 1] || { ml: 100, priceInr: dto.priceInr };

  const existing = await prisma.cartItem.findUnique({
    where: {
      userId_perfumeId_sizeMl: {
        userId: session.id,
        perfumeId: perfume.id,
        sizeMl: chosenSize.ml,
      },
    },
  });

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: {
        quantity: Math.min(20, existing.quantity + quantity),
        unitPriceInr: chosenSize.priceInr,
      },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        userId: session.id,
        perfumeId: perfume.id,
        sizeMl: chosenSize.ml,
        quantity,
        unitPriceInr: chosenSize.priceInr,
      },
    });
  }

  return GET();
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const body = await req.json();
  const itemId = String(body.itemId || "");
  const quantity = Number(body.quantity || 0);

  const item = await prisma.cartItem.findUnique({ where: { id: itemId } });
  if (!item || item.userId !== session.id) {
    return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
  }

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity: Math.min(20, quantity) },
    });
  }
  return GET();
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const itemId = req.nextUrl.searchParams.get("itemId");
  if (itemId) {
    await prisma.cartItem.deleteMany({
      where: { id: itemId, userId: session.id },
    });
  } else {
    await prisma.cartItem.deleteMany({ where: { userId: session.id } });
  }
  return GET();
}
