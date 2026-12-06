"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Trash2,
  FileDown,
  MessageCircle,
  ShieldAlert,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { OrderDTO } from "@/lib/types";

export default function CartPage() {
  const {
    user,
    loadingUser,
    cartItems,
    subtotalInr,
    updateCartQty,
    removeCartItem,
    refreshAuthAndCart,
    showToast,
  } = useApp();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [whatsappTarget, setWhatsappTarget] = useState<"7874848643" | "7046626097">("7874848643");
  const [noReturnAccepted, setNoReturnAccepted] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<OrderDTO | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || "");
      setCustomerPhone((prev) => prev || user.phone || "");
      setShippingAddress((prev) => prev || user.address || "");
    }
  }, [user]);

  function buildWhatsAppUrl(order: OrderDTO, phoneNum: string): string {
    const itemsList = order.items
      .map(
        (i, idx) =>
          `${idx + 1}. ${i.name} (${i.sizeMl}ml) x${i.quantity} = Rs.${i.lineTotalInr.toLocaleString("en-IN")}`
      )
      .join("\n");

    const msg = [
      `*THE GHOST PERFUMES — NEW ORDER CONFIRMATION*`,
      `Order Bill ID: *${order.orderNumber}*`,
      `Customer: ${order.customerName} (${order.customerEmail})`,
      `Phone: ${order.customerPhone}`,
      `Delivery Address: ${order.shippingAddress}`,
      ``,
      `*Items Ordered:*`,
      itemsList,
      ``,
      `*Total Payable: Rs.${order.totalInr.toLocaleString("en-IN")}*`,
      `Policy Accepted: NO RETURNS ALLOWED (Final Sale)`,
      ``,
      `Please share payment details so I can complete my payment and activate Live Order Tracking.`,
    ].join("\n");

    return `https://wa.me/91${phoneNum}?text=${encodeURIComponent(msg)}`;
  }

  async function handleGenerateOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          shippingAddress,
          whatsappTarget,
          noReturnAccepted,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create order.");
        setPlacing(false);
        return;
      }
      setPlacedOrder(data.order);
      await refreshAuthAndCart();
      showToast(`Order Bill ${data.order.orderNumber} generated!`);
    } catch {
      setError("Network error while creating order.");
    } finally {
      setPlacing(false);
    }
  }

  if (loadingUser) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center font-mono text-xs uppercase tracking-widest">
        Synchronizing your bag...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="border border-[#BFA15E] bg-[#0F0F0F] p-10 text-[#F2E8D6]">
          <h1 className="font-display text-3xl text-[#BFA15E]">Sign In Required for Bag &amp; Checkout</h1>
          <p className="mt-3 text-sm text-[#F2E8D6]/80">
            To save your fragrances across devices, generate your Order Bill, and track delivery via
            WhatsApp, please sign in or register with your Email ID.
          </p>
          <Link href="/auth?next=/cart" className="tgp-btn-gold mt-6 inline-block px-7 py-3 text-xs">
            Sign In / Register
          </Link>
        </div>
      </div>
    );
  }

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="border border-[#BFA15E] bg-[#0F0F0F] p-8 text-[#F2E8D6]">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#BFA15E]">
            <CheckCircle2 className="h-5 w-5" />
            Order Bill Ready • Confirm on WhatsApp
          </div>
          <h1 className="mt-3 font-display text-3xl font-semibold text-[#F2E8D6]">
            Bill #{placedOrder.orderNumber}
          </h1>
          <p className="mt-2 text-sm text-[#F2E8D6]/80">
            Your order details file has been generated and saved to your account ({placedOrder.customerEmail}).
            Download your official bill below and click Confirm Order on WhatsApp to finalize payment.
          </p>

          {/* Bill Summary */}
          <div className="mt-6 border border-[#BFA15E]/35 p-4 text-sm">
            {placedOrder.items.map((item) => (
              <div
                key={`${item.perfumeId}-${item.sizeMl}`}
                className="flex justify-between border-b border-[#BFA15E]/15 py-2 last:border-0"
              >
                <span>
                  {item.name} ({item.sizeMl}ml) × {item.quantity}
                </span>
                <span className="font-mono text-[#BFA15E]">
                  ₹{item.lineTotalInr.toLocaleString("en-IN")}
                </span>
              </div>
            ))}
            <div className="mt-3 flex justify-between border-t border-[#BFA15E]/40 pt-3 font-mono text-base font-bold">
              <span>TOTAL PAYABLE</span>
              <span className="text-[#BFA15E]">
                ₹{placedOrder.totalInr.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Mandatory No Returns Stamp */}
          <div className="mt-4 flex items-center gap-2.5 border border-[#BFA15E] bg-[#F2E8D6] px-4 py-3 text-xs font-semibold text-[#0F0F0F]">
            <ShieldAlert className="h-4 w-4 shrink-0 text-[#0F0F0F]" />
            <span>NO RETURNS ALLOWED: All fragrance purchases are final upon payment.</span>
          </div>

          {/* Bill File Downloads */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <a
              href={`/api/orders/${placedOrder.id}/bill?format=html&download=1`}
              className="inline-flex items-center justify-center gap-2 border border-[#BFA15E] px-4 py-3 font-mono text-xs uppercase tracking-wider text-[#BFA15E] hover:bg-[#BFA15E] hover:text-[#0F0F0F]"
            >
              <FileDown className="h-4 w-4" />
              Download Bill (.HTML Invoice)
            </a>
            <a
              href={`/api/orders/${placedOrder.id}/bill?format=txt&download=1`}
              className="inline-flex items-center justify-center gap-2 border border-[#BFA15E] px-4 py-3 font-mono text-xs uppercase tracking-wider text-[#BFA15E] hover:bg-[#BFA15E] hover:text-[#0F0F0F]"
            >
              <FileDown className="h-4 w-4" />
              Download Bill (.TXT File)
            </a>
          </div>

          {/* Confirm Order on WhatsApp (Both Owner Numbers) */}
          <div className="mt-6 space-y-3">
            <a
              href={buildWhatsAppUrl(placedOrder, placedOrder.whatsappTarget)}
              target="_blank"
              rel="noreferrer"
              className="tgp-btn-gold flex items-center justify-center gap-2 px-6 py-4 text-xs"
            >
              <MessageCircle className="h-4 w-4" />
              Confirm Order on WhatsApp (+91 {placedOrder.whatsappTarget})
            </a>
            <a
              href={buildWhatsAppUrl(
                placedOrder,
                placedOrder.whatsappTarget === "7874848643" ? "7046626097" : "7874848643"
              )}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 border border-[#F2E8D6]/35 px-6 py-3 font-mono text-xs uppercase tracking-wider text-[#F2E8D6] hover:border-[#BFA15E] hover:text-[#BFA15E]"
            >
              <MessageCircle className="h-4 w-4" />
              Alternate WhatsApp Desk (+91{" "}
              {placedOrder.whatsappTarget === "7874848643" ? "7046626097" : "7874848643"})
            </a>
          </div>

          <div className="mt-6 flex justify-between border-t border-[#BFA15E]/25 pt-5">
            <Link href="/orders" className="inline-flex items-center gap-1.5 font-mono text-xs uppercase text-[#BFA15E] hover:underline">
              View Live Order Tracking <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/collection" className="font-mono text-xs uppercase text-[#F2E8D6]/75 hover:text-[#BFA15E]">
              Continue Browsing
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 border-b border-[#0F0F0F]/15 pb-4">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#0F0F0F]/70">
          Synced to {user.email}
        </p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-[#0F0F0F]">
          Your Atelier Bag &amp; WhatsApp Checkout
        </h1>
      </div>

      {cartItems.length === 0 ? (
        <div className="border border-[#BFA15E]/50 p-12 text-center">
          <p className="font-display text-2xl text-[#0F0F0F]">Your bag is currently empty.</p>
          <Link href="/collection" className="tgp-btn-gold mt-5 inline-block px-7 py-3 text-xs">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-7">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 border border-[#BFA15E]/40 p-4"
              >
                <div className="flex items-center gap-4">
                  <div
                    className="flex h-16 w-14 items-center justify-center border border-[#BFA15E] bg-[#0F0F0F]"
                    style={{
                      boxShadow: `inset 0 0 18px ${item.perfume.liquidHex}55`,
                    }}
                  >
                    <span className="font-mono text-[10px] text-[#BFA15E]">{item.sizeMl}ml</span>
                  </div>
                  <div>
                    <Link
                      href={`/perfumes/${item.perfume.slug}`}
                      className="font-display text-xl font-semibold text-[#0F0F0F] hover:underline"
                    >
                      {item.perfume.name}
                    </Link>
                    <div className="font-mono text-xs text-[#0F0F0F]/70">
                      {item.sizeMl} ml • ₹{item.unitPriceInr.toLocaleString("en-IN")} each
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center border border-[#0F0F0F]/30">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, item.quantity - 1)}
                      className="px-3 py-1.5 font-mono text-sm hover:bg-[#0F0F0F] hover:text-[#BFA15E]"
                    >
                      −
                    </button>
                    <span className="px-3 font-mono text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, item.quantity + 1)}
                      className="px-3 py-1.5 font-mono text-sm hover:bg-[#0F0F0F] hover:text-[#BFA15E]"
                    >
                      +
                    </button>
                  </div>
                  <div className="min-w-[85px] text-right font-mono font-bold">
                    ₹{item.lineTotalInr.toLocaleString("en-IN")}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCartItem(item.id)}
                    aria-label="Remove item"
                    className="p-2 text-[#0F0F0F]/70 hover:text-[#0F0F0F]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* WhatsApp Order & Bill Form */}
          <form
            onSubmit={handleGenerateOrder}
            className="border border-[#BFA15E] bg-[#0F0F0F] p-6 text-[#F2E8D6] lg:col-span-5"
          >
            <h2 className="font-display text-2xl font-semibold text-[#BFA15E]">
              Order on WhatsApp
            </h2>
            <p className="mt-1 text-xs text-[#F2E8D6]/75">
              Generates your downloadable bill file &amp; opens WhatsApp with complete order details.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[#BFA15E]">
                  Recipient Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full border border-[#BFA15E]/40 bg-[#181818] px-3 py-2 text-sm text-[#F2E8D6]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[#BFA15E]">
                  Mobile / WhatsApp Number
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Your 10-digit number"
                  className="mt-1 w-full border border-[#BFA15E]/40 bg-[#181818] px-3 py-2 text-sm text-[#F2E8D6]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[#BFA15E]">
                  Full Delivery Address
                </label>
                <textarea
                  rows={2}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House/Flat, Street, City, State, PIN"
                  className="mt-1 w-full border border-[#BFA15E]/40 bg-[#181818] px-3 py-2 text-sm text-[#F2E8D6]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[#BFA15E]">
                  Select WhatsApp Order Desk
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setWhatsappTarget("7874848643")}
                    className={`border py-2 font-mono text-xs ${
                      whatsappTarget === "7874848643"
                        ? "border-[#BFA15E] bg-[#BFA15E] font-bold text-[#0F0F0F]"
                        : "border-[#BFA15E]/40 text-[#F2E8D6]"
                    }`}
                  >
                    +91 7874848643
                  </button>
                  <button
                    type="button"
                    onClick={() => setWhatsappTarget("7046626097")}
                    className={`border py-2 font-mono text-xs ${
                      whatsappTarget === "7046626097"
                        ? "border-[#BFA15E] bg-[#BFA15E] font-bold text-[#0F0F0F]"
                        : "border-[#BFA15E]/40 text-[#F2E8D6]"
                    }`}
                  >
                    +91 7046626097
                  </button>
                </div>
              </div>

              <div className="border-t border-[#BFA15E]/30 pt-4">
                <div className="flex justify-between font-mono text-base font-bold">
                  <span>Order Total</span>
                  <span className="text-[#BFA15E]">₹{subtotalInr.toLocaleString("en-IN")}</span>
                </div>
              </div>

              {/* Mandatory No Returns Notice During Payment / Order */}
              <div className="border border-[#BFA15E] bg-[#F2E8D6] p-3.5 text-xs text-[#0F0F0F]">
                <div className="flex items-center gap-2 font-bold uppercase tracking-wider">
                  <ShieldAlert className="h-4 w-4" />
                  Payment Policy: No Returns Allowed
                </div>
                <p className="mt-1 leading-relaxed">
                  Due to artisanal batch sealing and hygiene standards,{" "}
                  <strong>no returns or refunds are allowed</strong> once payment is completed.
                </p>
                <label className="mt-2.5 flex cursor-pointer items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={noReturnAccepted}
                    onChange={(e) => setNoReturnAccepted(e.target.checked)}
                    className="h-4 w-4 accent-[#0F0F0F]"
                  />
                  <span>I understand &amp; accept the No Returns Policy</span>
                </label>
              </div>

              {error && (
                <div className="border border-red-400/60 bg-red-950/40 p-3 text-xs text-[#F2E8D6]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={placing}
                className="tgp-btn-gold flex w-full items-center justify-center gap-2 py-3.5 text-xs disabled:opacity-60"
              >
                <MessageCircle className="h-4 w-4" />
                {placing ? "Generating Order Bill..." : "Generate Bill & Order on WhatsApp"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
