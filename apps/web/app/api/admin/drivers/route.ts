import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { isAdminRole } from "@/lib/auth/roles";
import { normalizePlate } from "@/lib/plates/normalize";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });
  const role = (session as any).role as string | undefined;
  if (!isAdminRole(role as any)) return new NextResponse("Forbidden", { status: 403 });

  const url = new URL(req.url);
  const nin = url.searchParams.get("nin") ?? undefined;
  const plateRaw = url.searchParams.get("plate") ?? undefined;
  const plate = plateRaw ? normalizePlate(plateRaw).normalized : undefined;

  if (!nin && !plate) {
    return NextResponse.json({ error: "missing_query" }, { status: 400 });
  }

  const user = nin
    ? await prisma.user.findUnique({
        where: { nin },
        include: { vehicles: true },
      })
    : await prisma.user.findFirst({
        where: { vehicles: { some: { plateNormalized: plate } } },
        include: { vehicles: true },
      });

  if (!user) return new NextResponse("Not found", { status: 404 });

  return NextResponse.json({
    id: user.id,
    role: user.role,
    nin: user.nin,
    fullName: user.fullName,
    wilayaCode: user.wilayaCode,
    dateOfBirth: user.dateOfBirth?.toISOString() ?? null,
    email: user.email,
    phone: user.phone,
    vehicles: user.vehicles.map((v) => ({
      id: v.id,
      plate: v.plateNormalized,
      isPrimary: v.isPrimary,
      isActive: v.isActive,
    })),
  });
}

