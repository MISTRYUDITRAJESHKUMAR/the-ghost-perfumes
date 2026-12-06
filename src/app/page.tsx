import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, FlaskConical } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { serializePage, serializePerfume } from "@/lib/serializers";
import { Perfume3DStage } from "@/components/Perfume3DStage";
import { PerfumeCard } from "@/components/PerfumeCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const pageRow = await prisma.pageContent.findUnique({ where: { pageKey: "home" } });
  const page = pageRow ? serializePage(pageRow) : null;

  const allPerfumesRows = await prisma.perfume.findMany({
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });
  const allPerfumes = allPerfumesRows.map(serializePerfume);

  const featuredSlugs = page?.featuredSlugs || [];
  const featured =
    featuredSlugs.length > 0
      ? allPerfumes.filter((p) => featuredSlugs.includes(p.slug))
      : allPerfumes.filter((p) => p.featured).slice(0, 4);

  const heroBottle = featured[0] || allPerfumes[0];

  return (
    <div>
      {/* Announcement Strip */}
      {page?.announcementText && (
        <div className="border-b border-[#BFA15E]/30 bg-[#0F0F0F] px-4 py-2 text-center font-mono text-[11px] tracking-[0.16em] text-[#BFA15E]">
          {page.announcementText}
        </div>
      )}

      {/* Hero Section — 60% Ivory / 30% Obsidian / 10% Gold */}
      <section className="relative overflow-hidden bg-[#0F0F0F] text-[#F2E8D6]">
        {page?.heroImageUrl && (
          <img
            src={page.heroImageUrl}
            alt="Atelier Hero Backdrop"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}
        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#BFA15E]">
              {page?.eyebrow || "HAUTE PARFUMERIE • EST. 2026"}
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.06] tracking-tight text-[#F2E8D6] sm:text-6xl">
              {page?.headline || "Scents That Linger Like Memory."}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#F2E8D6]/85">
              {page?.subheadline}
            </p>
            <p className="mt-4 border-l-2 border-[#BFA15E] pl-4 font-mono text-xs uppercase tracking-[0.22em] text-[#BFA15E]">
              {page?.slogan || "UNSEEN PRESENCE. UNFORGETTABLE TRAIL."}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href={page?.ctaLink || "/collection"}
                className="tgp-btn-gold inline-flex items-center gap-2 px-7 py-3.5 text-xs"
              >
                {page?.ctaText || "Explore 3D Collection"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/drydown"
                className="inline-flex items-center gap-2 border border-[#BFA15E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#BFA15E] transition hover:bg-[#BFA15E] hover:text-[#0F0F0F]"
              >
                <FlaskConical className="h-4 w-4" />
                Try 6-Hour Drydown Lab
              </Link>
            </div>

            {/* 3 Craft Metrics */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#BFA15E]/25 pt-6">
              <div>
                <div className="font-display text-2xl font-bold text-[#BFA15E] sm:text-3xl">
                  {page?.extra?.statOneValue || "32%"}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-[#F2E8D6]/70">
                  {page?.extra?.statOneLabel || "Extrait Concentration"}
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#BFA15E] sm:text-3xl">
                  {page?.extra?.statTwoValue || "12+ Hrs"}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-[#F2E8D6]/70">
                  {page?.extra?.statTwoLabel || "Skin Longevity"}
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#BFA15E] sm:text-3xl">
                  {page?.extra?.statThreeValue || "90 Days"}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-[#F2E8D6]/70">
                  {page?.extra?.statThreeLabel || "Maceration Cycle"}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Live Interactive 3D WebGL Bottle */}
          <div className="lg:col-span-5">
            <div>
              <Perfume3DStage
                name={heroBottle ? heroBottle.name : "The Ghost Perfumes"}
                modelUrl={heroBottle ? heroBottle.modelUrl : "/models/SCENT-OF-DEATH-bottle-3D.glb"}
                liquidHex={heroBottle ? heroBottle.liquidHex : "#D99E40"}
                bottleShape={heroBottle ? heroBottle.bottleShape : "tall"}
                capStyle={heroBottle ? heroBottle.capStyle : "black"}
                heightClass="h-[380px] sm:h-[440px]"
              />
              <div className="mt-3 flex items-center justify-between border border-[#BFA15E]/30 bg-[#0F0F0F] px-4 py-3 text-xs">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#BFA15E]">
                    {heroBottle ? "Signature Spotlight" : "Atelier 3D Flacon"}
                  </span>
                  <div className="font-display text-base text-[#F2E8D6]">
                    {heroBottle ? heroBottle.name : "The Ghost Perfumes — Signature Bottle"}
                  </div>
                </div>
                <Link
                  href={heroBottle ? `/perfumes/${heroBottle.slug}` : "/collection"}
                  className="border border-[#BFA15E] px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#BFA15E] hover:bg-[#BFA15E] hover:text-[#0F0F0F]"
                >
                  {heroBottle ? "Inspect" : "Vault"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Narrative on Warm Sand Ivory (#F2E8D6) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-10 border border-[#BFA15E]/35 p-6 sm:p-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#0F0F0F]/70">
              Olfactory Philosophy
            </span>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#0F0F0F] sm:text-4xl">
              Composed Like Shadow, Remembered Like Gold.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#0F0F0F]/85 sm:text-base">
              {page?.bodyText}
            </p>
            <div className="mt-6 flex flex-wrap gap-6 text-xs font-medium text-[#0F0F0F]">
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#BFA15E]" />
                3D Flacon Inspection
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#BFA15E]" />
                Cross-Device Email Sync
              </span>
              <span className="inline-flex items-center gap-2">
                <FlaskConical className="h-4 w-4 text-[#BFA15E]" />
                WhatsApp Concierge &amp; Live Tracking
              </span>
            </div>
          </div>
          <div className="md:col-span-5">
            {page?.secondaryImageUrl && (
              <img
                src={page.secondaryImageUrl}
                alt="The Ghost Perfumes Craft"
                className="h-56 w-full border border-[#BFA15E]/40 object-cover"
              />
            )}
          </div>
        </div>
      </section>

      {/* Curated Signatures Grid */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#0F0F0F]/15 pb-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#0F0F0F]/70">
              Curated Vault
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#0F0F0F]">
              Featured Signatures
            </h2>
          </div>
          <Link
            href="/collection"
            className="tgp-btn-outline inline-flex items-center gap-2 px-5 py-2.5 text-xs"
          >
            View All &amp; Filter ({allPerfumes.length})
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="border border-[#BFA15E]/50 p-10 text-center">
            <p className="font-display text-2xl text-[#0F0F0F]">
              The Vault Is Ready for Your First Fragrance.
            </p>
            <p className="mt-2 text-sm text-[#0F0F0F]/75">
              Sign in as Owner in the Admin Portal to add perfumes to your catalog.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.slice(0, 4).map((perfume) => (
              <PerfumeCard key={perfume.id} perfume={perfume} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
