import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { normalizePlate, isValidSupportedPlate } from "@/lib/plates/normalize";

const CreateSchema = z.object({
  plate: z.string().min(4).max(32),
  isPrimary: z.boolean().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });
  const userId = (session as any).userId as string | undefined;
  const role = (session as any).role as string | undefined;
  if (!userId || role !== "DRIVER") return new NextResponse("Forbidden", { status: 403 });

  const vehicles = await prisma.vehicle.findMany({
    where: { userId },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({
    items: vehicles.map((v) => ({
      id: v.id,
      plate: v.plateNormalized,
      isPrimary: v.isPrimary,
      isActive: v.isActive,
    })),
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });
  const userId = (session as any).userId as string | undefined;
  const role = (session as any).role as string | undefined;
  if (!userId || role !== "DRIVER") return new NextResponse("Forbidden", { status: 403 });

  const json = await req.json().catch(() => null);
  const parsed = CreateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const plate = normalizePlate(parsed.data.plate);
  if (!isValidSupportedPlate(plate.normalized)) {
    return NextResponse.json({ error: "invalid_plate_format" }, { status: 400 });
  }

  const created = await prisma.$transaction(async (tx) => {
    if (parsed.data.isPrimary) {
      await tx.vehicle.updateMany({
        where: { userId },
        data: { isPrimary: false },
      });
    }

    return await tx.vehicle.create({
      data: {
        userId,
        plateRaw: parsed.data.plate,
        plateNormalized: plate.normalized,
        isPrimary: parsed.data.isPrimary ?? false,
        isActive: true,
      },
    });
  });

  return NextResponse.json({
    id: created.id,
    plate: created.plateNormalized,
    isPrimary: created.isPrimary,
    isActive: created.isActive,
  });
}

