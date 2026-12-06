import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeOrder } from "@/lib/serializers";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const orderRow = await prisma.order.findFirst({
    where: { OR: [{ id }, { orderNumber: id }] },
  });

  if (!orderRow) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (orderRow.userId !== session.id && !session.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const order = serializeOrder(orderRow);
  const format = req.nextUrl.searchParams.get("format") || "html";
  const download = req.nextUrl.searchParams.get("download") === "1";

  if (format === "txt") {
    const lines = [
      "================================================================",
      "                    THE GHOST PERFUMES                          ",
      "             OFFICIAL ORDER BILL & INVOICE SUMMARY              ",
      "================================================================",
      `Order Number    : ${order.orderNumber}`,
      `Order Date      : ${new Date(order.createdAt).toLocaleString("en-IN")}`,
      `Customer Email  : ${order.customerEmail}`,
      `Customer Name   : ${order.customerName}`,
      `Phone           : ${order.customerPhone}`,
      `Delivery Address: ${order.shippingAddress}`,
      `WhatsApp Desk   : +91 ${order.whatsappTarget} (Alt: +91 7046626097 / +91 7874848643)`,
      "----------------------------------------------------------------",
      "ITEMS ORDERED:",
      ...order.items.map(
        (i, idx) =>
          `${idx + 1}. ${i.name} (${i.sizeMl} ml) x ${i.quantity}  @ Rs.${i.unitPriceInr.toLocaleString("en-IN")}  = Rs.${i.lineTotalInr.toLocaleString("en-IN")}`
      ),
      "----------------------------------------------------------------",
      `SUBTOTAL        : Rs.${order.subtotalInr.toLocaleString("en-IN")}`,
      `TOTAL PAYABLE   : Rs.${order.totalInr.toLocaleString("en-IN")}`,
      `PAYMENT STATUS  : ${order.paymentStatus}`,
      `LIVE TRACKING   : ${order.trackingStage}`,
      `DELIVERY ETA    : ${order.estimatedDelivery}`,
      "----------------------------------------------------------------",
      "POLICY NOTICE   : NO RETURNS ALLOWED / ALL SALES FINAL UPON PAYMENT.",
      "================================================================",
    ];
    return new NextResponse(lines.join("\n"), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        ...(download
          ? { "Content-Disposition": `attachment; filename="${order.orderNumber}-bill.txt"` }
          : {}),
      },
    });
  }

  const itemRowsHtml = order.items
    .map(
      (i) => `
      <tr>
        <td style="padding:12px 8px;border-bottom:1px solid #d9cbb3;"><strong>${i.name}</strong><br><span style="font-size:12px;opacity:.7;">${i.sizeMl} ml Flacon</span></td>
        <td style="padding:12px 8px;border-bottom:1px solid #d9cbb3;text-align:center;">${i.quantity}</td>
        <td style="padding:12px 8px;border-bottom:1px solid #d9cbb3;text-align:right;">₹${i.unitPriceInr.toLocaleString("en-IN")}</td>
        <td style="padding:12px 8px;border-bottom:1px solid #d9cbb3;text-align:right;"><strong>₹${i.lineTotalInr.toLocaleString("en-IN")}</strong></td>
      </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Bill ${order.orderNumber} — The Ghost Perfumes</title>
</head>
<body style="margin:0;padding:32px;background:#F2E8D6;color:#0F0F0F;font-family:Georgia,serif;">
  <div style="max-width:720px;margin:0 auto;border:1px solid #BFA15E;background:#F2E8D6;padding:36px;">
    <div style="background:#0F0F0F;color:#F2E8D6;padding:24px 28px;display:flex;justify-content:space-between;align-items:center;">
      <div>
        <div style="color:#BFA15E;font-size:11px;letter-spacing:4px;text-transform:uppercase;">Haute Parfumerie</div>
        <h1 style="margin:6px 0 0;font-size:24px;letter-spacing:3px;color:#BFA15E;">THE GHOST PERFUMES</h1>
      </div>
      <div style="text-align:right;font-family:monospace;font-size:12px;">
        <div>INVOICE / ORDER BILL</div>
        <div style="color:#BFA15E;font-size:14px;margin-top:4px;">${order.orderNumber}</div>
      </div>
    </div>
    <div style="padding:24px 0;display:grid;grid-template-columns:1fr 1fr;gap:16px;font-family:sans-serif;font-size:13px;border-bottom:1px solid #BFA15E;">
      <div>
        <div style="text-transform:uppercase;font-size:11px;letter-spacing:2px;color:#0F0F0F;opacity:.6;">Billed To</div>
        <div style="margin-top:6px;font-weight:700;">${order.customerName}</div>
        <div>${order.customerEmail}</div>
        <div>${order.customerPhone}</div>
        <div style="margin-top:4px;">${order.shippingAddress}</div>
      </div>
      <div style="text-align:right;">
        <div style="text-transform:uppercase;font-size:11px;letter-spacing:2px;opacity:.6;">Order & Tracking</div>
        <div style="margin-top:6px;">Date: ${new Date(order.createdAt).toLocaleString("en-IN")}</div>
        <div>Payment: <strong>${order.paymentStatus}</strong></div>
        <div>Stage: <strong>${order.trackingStage}</strong></div>
        <div>ETA: <strong>${order.estimatedDelivery}</strong></div>
      </div>
    </div>
    <table style="width:100%;border-collapse:collapse;margin-top:20px;font-family:sans-serif;font-size:14px;">
      <thead>
        <tr style="border-bottom:2px solid #0F0F0F;text-transform:uppercase;font-size:11px;letter-spacing:1.5px;">
          <th style="text-align:left;padding:10px 8px;">Fragrance</th>
          <th style="text-align:center;padding:10px 8px;">Qty</th>
          <th style="text-align:right;padding:10px 8px;">Unit</th>
          <th style="text-align:right;padding:10px 8px;">Total</th>
        </tr>
      </thead>
      <tbody>${itemRowsHtml}</tbody>
    </table>
    <div style="margin-top:20px;text-align:right;font-family:sans-serif;">
      <div style="font-size:18px;"><strong>Grand Total: ₹${order.totalInr.toLocaleString("en-IN")}</strong></div>
    </div>
    <div style="margin-top:28px;background:#0F0F0F;color:#F2E8D6;padding:16px 20px;font-family:sans-serif;font-size:12px;">
      <strong style="color:#BFA15E;">IMPORTANT — NO RETURNS POLICY:</strong> All perfume and extrait purchases are final upon payment. No returns or exchanges are permitted.
      <div style="margin-top:6px;opacity:.85;">WhatsApp Order Concierge: +91 7874848643 | +91 7046626097</div>
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      ...(download
        ? { "Content-Disposition": `attachment; filename="${order.orderNumber}-bill.html"` }
        : {}),
    },
  });
}
