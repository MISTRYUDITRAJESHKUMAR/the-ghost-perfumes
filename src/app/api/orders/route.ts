import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeOrder } from "@/lib/serializers";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders: orders.map(serializeOrder) });
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await req.json();
  const customerName = String(body.customerName || session.name || "").trim();
  const customerPhone = String(body.customerPhone || session.phone || "").trim();
  const shippingAddress = String(body.shippingAddress || session.address || "").trim();
  const whatsappTarget = body.whatsappTarget === "7046626097" ? "7046626097" : "7874848643";
  const noReturnAccepted = Boolean(body.noReturnAccepted);

  if (!customerName || !customerPhone || !shippingAddress) {
    return NextResponse.json(
      { error: "Full name, phone number, and shipping address are required." },
      { status: 400 }
    );
  }

  if (!noReturnAccepted) {
    return NextResponse.json(
      { error: "Please acknowledge the No Returns / Final Sale policy before placing your order." },
      { status: 400 }
    );
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { userId: session.id },
    include: { perfume: true },
  });

  if (cartItems.length === 0) {
    return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  }

  const items = cartItems.map((ci) => ({
    perfumeId: ci.perfumeId,
    slug: ci.perfume.slug,
    name: ci.perfume.name,
    sizeMl: ci.sizeMl,
    quantity: ci.quantity,
    unitPriceInr: ci.unitPriceInr,
    lineTotalInr: ci.unitPriceInr * ci.quantity,
  }));

  const subtotalInr = items.reduce((sum, i) => sum + i.lineTotalInr, 0);
  const totalInr = subtotalInr;
  const rand = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `TGP-${new Date().getFullYear()}-${rand}`;

  const initialTimeline = [
    {
      stage: "Order Placed (WhatsApp)",
      timestamp: new Date().toISOString(),
      note: `Bill ${orderNumber} generated. Directed to WhatsApp Concierge (+91 ${whatsappTarget}). Final Sale (No Returns) acknowledged.`,
    },
  ];

  // Persist profile details on user's email for future device sync
  await prisma.user.update({
    where: { id: session.id },
    data: {
      name: customerName,
      phone: customerPhone,
      address: shippingAddress,
    },
  });

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId: session.id,
      customerEmail: session.email,
      customerName,
      customerPhone,
      shippingAddress,
      whatsappTarget,
      subtotalInr,
      totalInr,
      noReturnAccepted: true,
      paymentStatus: "Awaiting Payment",
      trackingStage: "Order Placed (WhatsApp)",
      estimatedDelivery: "Confirmed upon WhatsApp payment verification",
      trackingNote: `Bill generated. Complete payment with WhatsApp Concierge (+91 ${whatsappTarget}).`,
      itemsJson: JSON.stringify(items),
      timelineJson: JSON.stringify(initialTimeline),
    },
  });

  await prisma.cartItem.deleteMany({ where: { userId: session.id } });

  return NextResponse.json({ order: serializeOrder(order) }, { status: 201 });
}
