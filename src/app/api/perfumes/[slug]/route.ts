import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializePerfume } from "@/lib/serializers";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const perfume = await prisma.perfume.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
  });
  if (!perfume) {
    return NextResponse.json({ error: "Perfume not found" }, { status: 404 });
  }
  return NextResponse.json({ perfume: serializePerfume(perfume) });
}
