import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializePage } from "@/lib/serializers";

export async function GET() {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json(
      { error: "Forbidden: Admin portal is locked to the owner's email only." },
      { status: 403 }
    );
  }
  const pages = await prisma.pageContent.findMany({ orderBy: { pageKey: "asc" } });
  return NextResponse.json({ pages: pages.map(serializePage) });
}

export async function PUT(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json(
      { error: "Forbidden: Admin portal is locked to the owner's email only." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const pageKey = String(body.pageKey || "");
  if (!pageKey) {
    return NextResponse.json({ error: "pageKey is required" }, { status: 400 });
  }

  const updated = await prisma.pageContent.update({
    where: { pageKey },
    data: {
      navLabel: typeof body.navLabel === "string" ? body.navLabel : undefined,
      title: typeof body.title === "string" ? body.title : undefined,
      eyebrow: typeof body.eyebrow === "string" ? body.eyebrow : undefined,
      headline: typeof body.headline === "string" ? body.headline : undefined,
      subheadline: typeof body.subheadline === "string" ? body.subheadline : undefined,
      slogan: typeof body.slogan === "string" ? body.slogan : undefined,
      bodyText: typeof body.bodyText === "string" ? body.bodyText : undefined,
      heroImageUrl: typeof body.heroImageUrl === "string" ? body.heroImageUrl : undefined,
      secondaryImageUrl:
        typeof body.secondaryImageUrl === "string" ? body.secondaryImageUrl : undefined,
      ctaText: typeof body.ctaText === "string" ? body.ctaText : undefined,
      ctaLink: typeof body.ctaLink === "string" ? body.ctaLink : undefined,
      announcementText:
        typeof body.announcementText === "string" ? body.announcementText : undefined,
      featuredSlugsJson: Array.isArray(body.featuredSlugs)
        ? JSON.stringify(body.featuredSlugs)
        : undefined,
      extraJson:
        body.extra && typeof body.extra === "object"
          ? JSON.stringify(body.extra)
          : undefined,
    },
  });

  return NextResponse.json({ page: serializePage(updated) });
}
