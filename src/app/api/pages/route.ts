import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializePage } from "@/lib/serializers";

export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key");
  if (key) {
    const page = await prisma.pageContent.findUnique({ where: { pageKey: key } });
    if (!page) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }
    return NextResponse.json({ page: serializePage(page) });
  }
  const pages = await prisma.pageContent.findMany({ orderBy: { pageKey: "asc" } });
  return NextResponse.json({ pages: pages.map(serializePage) });
}
