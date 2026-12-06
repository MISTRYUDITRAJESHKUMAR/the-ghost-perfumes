import React from "react";
import Link from "next/link";
import { MessageCircle, ShieldAlert, Clock, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { serializePage } from "@/lib/serializers";

export const dynamic = "force-dynamic";

export default async function AtelierPage() {
  const pageRow = await prisma.pageContent.findUnique({ where: { pageKey: "atelier" } });
  const page = pageRow ? serializePage(pageRow) : null;

  const wa1 = page?.extra?.whatsapp1 || "7874848643";
  const wa2 = page?.extra?.whatsapp2 || "7046626097";

  return (
    <div>
      <section className="relative overflow-hidden bg-[#0F0F0F] px-4 py-14 text-[#F2E8D6] sm:px-6">
        {page?.heroImageUrl && (
          <img
            src={page.heroImageUrl}
            alt="Atelier Hero Backdrop"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}
        <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#BFA15E]">
              {page?.eyebrow || "PRIVATE CONCIERGE • WHATSAPP DIRECT"}
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">
              {page?.headline || "Bespoke Ordering & Concierge Care."}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#F2E8D6]/85">
              {page?.subheadline}
            </p>
            <p className="mt-4 font-mono text-xs uppercase tracking-[0.22em] text-[#BFA15E]">
              {page?.slogan}
            </p>
          </div>
          {page?.secondaryImageUrl && (
            <div className="lg:col-span-4">
              <img
                src={page.secondaryImageUrl}
                alt="Atelier Boutique Visual"
                className="h-44 w-full border border-[#BFA15E]/50 object-cover"
              />
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="border border-[#BFA15E]/50 p-7">
            <h2 className="font-display text-2xl font-semibold text-[#0F0F0F]">
              WhatsApp Order &amp; Consultation Desk
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#0F0F0F]/85">
              {page?.bodyText}
            </p>

            <div className="mt-6 space-y-3">
              <a
                href={`https://wa.me/91${wa1}?text=${encodeURIComponent(
                  "Hello The Ghost Perfumes Atelier, I would like guidance on selecting a fragrance."
                )}`}
                target="_blank"
                rel="noreferrer"
                className="tgp-btn-gold flex items-center justify-between px-5 py-3.5 text-xs"
              >
                <span className="inline-flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Primary Desk (+91 {wa1})
                </span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href={`https://wa.me/91${wa2}?text=${encodeURIComponent(
                  "Hello The Ghost Perfumes Atelier, I would like to place or inquire about an order."
                )}`}
                target="_blank"
                rel="noreferrer"
                className="tgp-btn-outline flex items-center justify-between px-5 py-3.5 text-xs"
              >
                <span className="inline-flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Secondary Desk (+91 {wa2})
                </span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-6 flex items-center gap-2 font-mono text-xs text-[#0F0F0F]/75">
              <Clock className="h-4 w-4 text-[#BFA15E]" />
              <span>{page?.extra?.studioHours || "Mon–Sun, 10:00 AM – 10:00 PM IST"}</span>
            </div>
          </div>

          <div className="flex flex-col justify-between border border-[#BFA15E] bg-[#0F0F0F] p-7 text-[#F2E8D6]">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#BFA15E]">
                <ShieldAlert className="h-4 w-4" />
                Strict Purchase Policy
              </div>
              <h2 className="mt-3 font-display text-2xl font-semibold text-[#F2E8D6]">
                No Returns Allowed Upon Payment
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#F2E8D6]/85">
                {page?.extra?.returnPolicy ||
                  "Strictly No Returns Allowed After Payment (Final Sale for Fragrance Authenticity & Hygiene)."}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#F2E8D6]/75">
                Once your cart bill is generated and payment is completed via WhatsApp, our Admin
                immediately updates your order&apos;s live tracking timeline and exact delivery ETA.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/orders" className="tgp-btn-gold px-5 py-3 text-xs">
                Track Existing Orders
              </Link>
              <Link
                href="/collection"
                className="border border-[#BFA15E] px-5 py-3 text-xs font-semibold uppercase tracking-widest text-[#BFA15E] hover:bg-[#BFA15E] hover:text-[#0F0F0F]"
              >
                Browse Vault
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
