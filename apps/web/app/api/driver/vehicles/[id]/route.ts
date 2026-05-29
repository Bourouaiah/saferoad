import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });
  const userId = (session as any).userId as string | undefined;
  const role = (session as any).role as string | undefined;
  if (!userId || role !== "DRIVER") return new NextResponse("Forbidden", { status: 403 });

  const { id } = await ctx.params;

  const v = await prisma.vehicle.findUnique({ where: { id } });
  if (!v || v.userId !== userId) return new NextResponse("Not found", { status: 404 });

  if (v.isPrimary) {
    return NextResponse.json({ error: "cannot_delete_primary_plate" }, { status: 400 });
  }

  await prisma.vehicle.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}

