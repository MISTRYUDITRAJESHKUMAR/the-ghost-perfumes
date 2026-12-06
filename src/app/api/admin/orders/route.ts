import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeOrder } from "@/lib/serializers";
import { OrderTimelineEvent } from "@/lib/types";

export async function GET() {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json({ error: "Forbidden: Owner email required." }, { status: 403 });
  }
  const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ orders: orders.map(serializeOrder) });
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json({ error: "Forbidden: Owner email required." }, { status: 403 });
  }

  const body = await req.json();
  const orderId = String(body.orderId || "");
  if (!orderId) {
    return NextResponse.json({ error: "orderId is required" }, { status: 400 });
  }

  const existing = await prisma.order.findUnique({ where: { id: orderId } });
  if (!existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const nextStage = String(body.trackingStage || existing.trackingStage);
  const nextPayment = String(body.paymentStatus || existing.paymentStatus);
  const nextEta = String(body.estimatedDelivery || existing.estimatedDelivery);
  const nextNote = String(body.trackingNote || existing.trackingNote);

  let timeline: OrderTimelineEvent[] = [];
  try {
    timeline = JSON.parse(existing.timelineJson) as OrderTimelineEvent[];
  } catch {
    timeline = [];
  }

  if (
    nextStage !== existing.trackingStage ||
    nextNote !== existing.trackingNote ||
    nextPayment !== existing.paymentStatus
  ) {
    timeline.push({
      stage: nextStage,
      timestamp: new Date().toISOString(),
      note: `${nextNote} (Payment: ${nextPayment} • Delivery ETA: ${nextEta})`,
    });
  }

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: nextPayment,
      trackingStage: nextStage,
      estimatedDelivery: nextEta,
      trackingNote: nextNote,
      timelineJson: JSON.stringify(timeline),
    },
  });

  return NextResponse.json({ order: serializeOrder(updated) });
}
