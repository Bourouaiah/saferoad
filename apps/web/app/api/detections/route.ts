import { NextResponse } from "next/server";
import { DetectionPayloadSchema } from "@saferoad/shared";
import { prisma } from "@/lib/db/prisma";
import { normalizePlate, isValidSupportedPlate } from "@/lib/plates/normalize";
import { penaltyForViolationDzd } from "@/lib/money/penalties";
import { ViolationStatus, ViolationType } from "@prisma/client";
import { emailProvider } from "@/lib/notifications/email";

function mapViolationType(t: "no_seatbelt" | "phone_use"): ViolationType {
  return t === "no_seatbelt" ? ViolationType.NO_SEATBELT : ViolationType.PHONE_USE;
}

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = DetectionPayloadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const payload = parsed.data;
  const plate = normalizePlate(payload.plate);
  const violationType = mapViolationType(payload.violation_type);
  const occurredAt = new Date(payload.timestamp);

  const vehicle = isValidSupportedPlate(plate.normalized)
    ? await prisma.vehicle.findUnique({
        where: { plateNormalized: plate.normalized },
        include: { user: true },
      })
    : null;

  const ingest = await prisma.detectionIngest.create({
    data: {
      plateRaw: payload.plate,
      plateNormalized: plate.normalized,
      violationType,
      confidence: payload.confidence,
      timestamp: occurredAt,
      cameraId: payload.camera_id,
      evidencePath: payload.image_url,
      modelVersion: payload.model_version,
      resolvedDriverId: vehicle?.userId ?? null,
      resolutionNote: vehicle ? "plate_matched" : "unregistered_vehicle",
    },
  });

  const penaltyDzd = penaltyForViolationDzd(violationType);

  const violation = await prisma.violation.create({
    data: {
      driverId: vehicle?.userId ?? null,
      plateRaw: payload.plate,
      plateNormalized: plate.normalized,
      plateWilayaCode: plate.wilayaCode,
      violationType,
      confidence: payload.confidence,
      occurredAt,
      cameraId: payload.camera_id,
      evidencePath: payload.image_url,
      modelVersion: payload.model_version,
      status: vehicle ? ViolationStatus.UNPAID : ViolationStatus.UNREGISTERED_VEHICLE,
      penaltyDzd,
      ingestId: ingest.id,
    },
  });

  if (vehicle?.user?.email) {
    await emailProvider().send({
      to: vehicle.user.email,
      subject: "SafeRoad: New violation detected",
      text: `A new violation was detected for plate ${plate.normalized}. Status: ${vehicle ? "UNPAID" : "UNREGISTERED"}.\nViolation id: ${violation.id}`,
    });
  }

  return NextResponse.json({
    ingest_id: ingest.id,
    violation_id: violation.id,
    status: vehicle ? "linked" : "unregistered_logged",
    resolved_driver_id: vehicle?.userId ?? null,
  });
}

