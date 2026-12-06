"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw, FileDown, MessageCircle, Truck, ShieldAlert } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { OrderDTO } from "@/lib/types";

const STAGES = [
  "Order Placed (WhatsApp)",
  "Payment Confirmed",
  "Hand-Poured & Bottled",
  "Dispatched",
  "Out for Delivery",
  "Delivered",
];

export default function OrdersPage() {
  const { user, loadingUser } = useApp();
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadOrders();
      const timer = setInterval(loadOrders, 15000); // Live tracking sync every 15s
      return () => clearInterval(timer);
    } else if (!loadingUser) {
      setLoading(false);
    }
  }, [user, loadingUser, loadOrders]);

  if (loadingUser || loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center font-mono text-xs uppercase tracking-widest">
        Loading Live Order Tracking...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="border border-[#BFA15E] bg-[#0F0F0F] p-10 text-[#F2E8D6]">
          <h1 className="font-display text-3xl text-[#BFA15E]">Sign In to Track Your Orders</h1>
          <p className="mt-3 text-sm text-[#F2E8D6]/80">
            All WhatsApp orders and live delivery updates are synced to your Email ID across devices.
          </p>
          <Link href="/auth?next=/orders" className="tgp-btn-gold mt-6 inline-block px-7 py-3 text-xs">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#0F0F0F]/15 pb-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#0F0F0F]/70">
            Live Tracking • {user.email}
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#0F0F0F]">
            Orders &amp; Delivery Timeline
          </h1>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          className="tgp-btn-outline inline-flex items-center gap-2 px-4 py-2 text-xs"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Live Status
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="border border-[#BFA15E]/50 p-12 text-center">
          <p className="font-display text-2xl text-[#0F0F0F]">No orders placed yet.</p>
          <Link href="/collection" className="tgp-btn-gold mt-5 inline-block px-6 py-3 text-xs">
            Browse Perfumes
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {orders.map((order) => {
            const currentIdx = Math.max(
              0,
              STAGES.findIndex((s) => s.toLowerCase() === order.trackingStage.toLowerCase())
            );

            return (
              <div
                key={order.id}
                className="border border-[#BFA15E]/50 bg-[#F2E8D6] p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0F0F0F]/15 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-lg font-bold text-[#0F0F0F]">
                        {order.orderNumber}
                      </span>
                      <span className="bg-[#0F0F0F] px-2.5 py-0.5 font-mono text-[11px] uppercase text-[#BFA15E]">
                        {order.paymentStatus}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-[#0F0F0F]/70">
                      Placed {new Date(order.createdAt).toLocaleString("en-IN")} • WhatsApp Desk: +91{" "}
                      {order.whatsappTarget}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="font-mono text-xl font-bold text-[#0F0F0F]">
                      ₹{order.totalInr.toLocaleString("en-IN")}
                    </div>
                    <div className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-[#0F0F0F]/80">
                      <Truck className="h-3.5 w-3.5 text-[#BFA15E]" />
                      ETA: <strong>{order.estimatedDelivery}</strong>
                    </div>
                  </div>
                </div>

                {/* Live Stepper */}
                <div className="my-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {STAGES.map((stage, idx) => {
                    const active = idx <= currentIdx;
                    return (
                      <div
                        key={stage}
                        className={`border p-2.5 text-center font-mono text-[10px] uppercase tracking-wider ${
                          active
                            ? "border-[#0F0F0F] bg-[#0F0F0F] text-[#BFA15E]"
                            : "border-[#0F0F0F]/20 text-[#0F0F0F]/45"
                        }`}
                      >
                        <div className="mb-1 text-[9px] opacity-70">Step 0{idx + 1}</div>
                        {stage}
                      </div>
                    );
                  })}
                </div>

                {/* Latest Admin Update & Items */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                  <div className="border border-[#BFA15E] bg-[#0F0F0F] p-4 text-[#F2E8D6] md:col-span-6">
                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#BFA15E]">
                      Live Atelier Tracking Note
                    </div>
                    <p className="mt-2 text-sm text-[#F2E8D6]">{order.trackingNote}</p>

                    <div className="mt-4 space-y-2 border-t border-[#BFA15E]/25 pt-3">
                      {order.timeline.map((ev, i) => (
                        <div key={i} className="text-xs text-[#F2E8D6]/80">
                          <span className="font-mono text-[#BFA15E]">{ev.stage}</span> —{" "}
                          <span>{new Date(ev.timestamp).toLocaleString("en-IN")}</span>
                          <div className="opacity-75">{ev.note}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between md:col-span-6">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-widest text-[#0F0F0F]/65">
                        Items &amp; Delivery
                      </div>
                      <ul className="mt-2 space-y-1.5 text-sm">
                        {order.items.map((i) => (
                          <li key={`${i.perfumeId}-${i.sizeMl}`} className="flex justify-between">
                            <span>
                              {i.name} ({i.sizeMl}ml) × {i.quantity}
                            </span>
                            <span className="font-mono font-semibold">
                              ₹{i.lineTotalInr.toLocaleString("en-IN")}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3 text-xs text-[#0F0F0F]/80">
                        Ship to: {order.customerName}, {order.shippingAddress} ({order.customerPhone})
                      </p>
                      <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-[#0F0F0F]/75">
                        <ShieldAlert className="h-3.5 w-3.5" /> Final Sale • No Returns Allowed
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <a
                        href={`/api/orders/${order.id}/bill?format=html&download=1`}
                        className="tgp-btn-outline inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px]"
                      >
                        <FileDown className="h-3.5 w-3.5" />
                        Download Bill
                      </a>
                      <a
                        href={`https://wa.me/91${order.whatsappTarget}?text=${encodeURIComponent(
                          `Hello The Ghost Perfumes, checking live status for my Order ${order.orderNumber}.`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="tgp-btn-gold inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Message Concierge
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
