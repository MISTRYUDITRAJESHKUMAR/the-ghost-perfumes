import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { serializePerfume } from "@/lib/serializers";
import { PerfumeDetailClient } from "@/components/PerfumeDetailClient";

export const dynamic = "force-dynamic";

export default async function PerfumeDetailPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const row = await prisma.perfume.findUnique({ where: { slug } });
  if (!row) notFound();

  return <PerfumeDetailClient perfume={serializePerfume(row)} />;
}
