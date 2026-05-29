import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { hashPassword } from "@/lib/security/password";
import { normalizePlate, isValidSupportedPlate } from "@/lib/plates/normalize";

const BodySchema = z.object({
  nin: z.string().min(5).max(32),
  fullName: z.string().min(2).max(120),
  wilayaCode: z.number().int().min(1).max(58),
  dateOfBirth: z.string().date(),
  email: z.string().email().optional(),
  phone: z.string().min(6).max(32).optional(),
  password: z.string().min(8).max(200),
  plate: z.string().min(4).max(32),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const body = parsed.data;
  const plate = normalizePlate(body.plate);
  if (!isValidSupportedPlate(plate.normalized)) {
    return NextResponse.json({ error: "invalid_plate_format" }, { status: 400 });
  }

  const passwordHash = await hashPassword(body.password);
  const dob = new Date(body.dateOfBirth);

  const created = await prisma.user.create({
    data: {
      role: "DRIVER",
      nin: body.nin,
      fullName: body.fullName,
      wilayaCode: body.wilayaCode,
      dateOfBirth: dob,
      email: body.email ?? null,
      phone: body.phone ?? null,
      passwordHash,
      vehicles: {
        create: {
          plateRaw: body.plate,
          plateNormalized: plate.normalized,
          isPrimary: true,
          isActive: true,
        },
      },
    },
    include: { vehicles: true },
  });

  return NextResponse.json({
    id: created.id,
    email: created.email,
    role: created.role,
    vehicles: created.vehicles.map((v) => ({ id: v.id, plate: v.plateNormalized })),
  });
}

