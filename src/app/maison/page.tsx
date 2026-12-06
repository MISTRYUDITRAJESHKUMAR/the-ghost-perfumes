import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { serializePage, serializePerfume } from "@/lib/serializers";
import { PerfumeCard } from "@/components/PerfumeCard";

export const dynamic = "force-dynamic";

export default async function MaisonPage() {
  const [pageRow, allPerfumesRows] = await Promise.all([
    prisma.pageContent.findUnique({ where: { pageKey: "maison" } }),
    prisma.perfume.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  const page = pageRow ? serializePage(pageRow) : null;
  const perfumes = allPerfumesRows.map(serializePerfume);
  const featured =
    page && page.featuredSlugs.length > 0
      ? perfumes.filter((p) => page.featuredSlugs.includes(p.slug))
      : perfumes.slice(0, 2);

  return (
    <div>
      <section className="relative overflow-hidden bg-[#0F0F0F] px-4 py-14 text-[#F2E8D6] sm:px-6">
        {page?.heroImageUrl && (
          <img
            src={page.heroImageUrl}
            alt="Maison Hero Backdrop"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}
        <div className="relative z-10 mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#BFA15E]">
            {page?.eyebrow || "THE HOUSE • LIVE ADMIN DISPATCH"}
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">
            {page?.headline || "Architecture in Glass, Gold & Resin."}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#F2E8D6]/85">
            {page?.subheadline}
          </p>
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.22em] text-[#BFA15E]">
            {page?.slogan}
          </p>
        </div>
      </section>

      {/* Shared Live Admin-Synced Dispatch Board */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="border border-[#BFA15E] bg-[#0F0F0F] p-7 text-[#F2E8D6] md:col-span-7">
            <div className="flex items-center justify-between gap-2 border-b border-[#BFA15E]/30 pb-3">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#BFA15E]">
                {page?.extra?.liveBulletinTitle || "Live Atelier Dispatch (Updated by Admin)"}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#F2E8D6]/60">
                Synced Live
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#F2E8D6]/90 sm:text-base">
              {page?.extra?.liveBulletinBody || page?.bodyText}
            </p>
            {page?.announcementText && (
              <div className="mt-6 border-l-2 border-[#BFA15E] bg-[#F2E8D6]/5 p-4 font-mono text-xs text-[#BFA15E]">
                {page.announcementText}
              </div>
            )}
            <div className="mt-6 text-xs text-[#F2E8D6]/65">
              Last updated by Atelier Admin:{" "}
              {page?.updatedAt ? new Date(page.updatedAt).toLocaleString("en-IN") : "Today"}
            </div>
          </div>

          <div className="border border-[#BFA15E]/40 p-7 md:col-span-5">
            {page?.secondaryImageUrl && (
              <img
                src={page.secondaryImageUrl}
                alt="Maison Craft Visual"
                className="mb-5 h-40 w-full border border-[#BFA15E]/40 object-cover"
              />
            )}
            <h2 className="font-display text-2xl font-semibold text-[#0F0F0F]">
              The 90-Day Standard
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#0F0F0F]/85">
              {page?.bodyText}
            </p>
            <ul className="mt-6 space-y-2.5 border-t border-[#0F0F0F]/15 pt-4 font-mono text-xs uppercase tracking-wider text-[#0F0F0F]">
              <li>• {page?.extra?.craftPillar1 || "32% Pure Extrait Oils"}</li>
              <li>• {page?.extra?.craftPillar2 || "90-Day Dark Maceration"}</li>
              <li>• {page?.extra?.craftPillar3 || "Zero Artificial Dye"}</li>
            </ul>
            <Link
              href={page?.ctaLink || "/collection"}
              className="tgp-btn-gold mt-6 inline-block px-6 py-3 text-xs"
            >
              {page?.ctaText || "Discover Our Perfumes"}
            </Link>
          </div>
        </div>

        {featured.length > 0 && (
          <div className="mt-14">
            <h2 className="mb-6 font-display text-3xl font-semibold text-[#0F0F0F]">
              Current Atelier Spotlight
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {featured.map((p) => (
                <PerfumeCard key={p.id} perfume={p} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
