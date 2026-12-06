import React from "react";
import { prisma } from "@/lib/prisma";
import { serializePage, serializePerfume } from "@/lib/serializers";
import { CollectionClient } from "@/components/CollectionClient";

export const dynamic = "force-dynamic";

export default async function CollectionPage() {
  const [pageRow, perfumeRows] = await Promise.all([
    prisma.pageContent.findUnique({ where: { pageKey: "collection" } }),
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
            alt="Collection Hero Backdrop"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}
        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#BFA15E]">
              {page?.eyebrow || "THE VAULT • 3D INTERACTIVE CATALOG"}
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">
              {page?.headline || "The Curated Fragrance Vault."}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F2E8D6]/80">
              {page?.subheadline}
            </p>
            {page?.slogan && (
              <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-[#BFA15E]">
                {page.slogan}
              </p>
            )}
          </div>
          {page?.secondaryImageUrl && (
            <div className="lg:col-span-4">
              <img
                src={page.secondaryImageUrl}
                alt="Collection Featured Visual"
                className="h-44 w-full border border-[#BFA15E]/50 object-cover"
              />
            </div>
          )}
        </div>
      </section>

      <CollectionClient initialPerfumes={perfumes} />
    </div>
  );
}
