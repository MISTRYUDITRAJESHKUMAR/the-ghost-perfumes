import React from "react";
import { prisma } from "@/lib/prisma";
import { serializePage, serializePerfume } from "@/lib/serializers";
import { DrydownEmbed } from "@/components/DrydownEmbed";

export const dynamic = "force-dynamic";

export default async function DrydownPage() {
  const [pageRow, perfumeRows] = await Promise.all([
    prisma.pageContent.findUnique({ where: { pageKey: "drydown" } }),
    prisma.perfume.findMany({ orderBy: [{ featured: "desc" }, { createdAt: "desc" }] }),
  ]);

  const page = pageRow ? serializePage(pageRow) : null;
  const perfumes = perfumeRows.map(serializePerfume);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-[#BFA15E]/30 bg-[#0F0F0F] px-4 py-12 text-[#F2E8D6] sm:px-6">
        {page?.heroImageUrl && (
          <img
            src={page.heroImageUrl}
            alt="Drydown Lab Hero Backdrop"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}
        <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#BFA15E]">
              {page?.eyebrow || "INTERACTIVE OLFACTORY TIMELINE"}
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">
              {page?.headline || "Spray & Witness Six Hours on Skin."}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F2E8D6]/85">
              {page?.subheadline}
            </p>
            {page?.slogan && (
              <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-[#BFA15E]">
                {page.slogan}
              </p>
            )}
          </div>
          {page?.secondaryImageUrl && (
            <div className="lg:col-span-4">
              <img
                src={page.secondaryImageUrl}
                alt="Drydown Lab Showcase"
                className="h-44 w-full border border-[#BFA15E]/50 object-cover"
              />
            </div>
          )}
        </div>
      </section>

      <div className="py-6">
        <DrydownEmbed perfumes={perfumes} />
      </div>
    </div>
  );
}
