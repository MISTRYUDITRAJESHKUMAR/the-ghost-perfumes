import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, isAdminEmail } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const updated = await prisma.user.update({
    where: { id: session.id },
    data: {
      name: typeof body.name === "string" && body.name.trim() ? body.name.trim() : session.name,
      phone: typeof body.phone === "string" ? body.phone.trim() : session.phone,
      address: typeof body.address === "string" ? body.address.trim() : session.address,
    },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      address: true,
    },
  });
  return NextResponse.json({
    user: { ...updated, isAdmin: isAdminEmail(updated.email) },
  });
}
