import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { createSignedEvidenceUrl } from "@/lib/notifications/evidence";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  const userId = (session as any).userId as string | undefined;
  const role = (session as any).role as string | undefined;
  if (!userId || role !== "DRIVER") return new NextResponse("Forbidden", { status: 403 });

  const url = new URL(req.url);
  const take = Math.min(parseInt(url.searchParams.get("take") ?? "20", 10), 50);

  const items = await prisma.violation.findMany({
    where: { driverId: userId },
    orderBy: { occurredAt: "desc" },
    take,
  });

  const enriched = await Promise.all(
    items.map(async (v) => ({
      id: v.id,
      occurredAt: v.occurredAt.toISOString(),
      violationType: v.violationType,
      confidence: v.confidence,
      status: v.status,
      penaltyDzd: v.penaltyDzd,
      plate: v.plateNormalized,
      cameraId: v.cameraId,
      evidenceUrl: await createSignedEvidenceUrl(v.evidencePath, 60),
    })),
  );

  return NextResponse.json({ items: enriched });
}

