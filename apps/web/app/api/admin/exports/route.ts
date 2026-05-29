import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { isAdminRole } from "@/lib/auth/roles";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });
  const role = (session as any).role as string | undefined;
  if (!isAdminRole(role as any)) return new NextResponse("Forbidden", { status: 403 });

  const url = new URL(req.url);
  const format = (url.searchParams.get("format") ?? "csv").toLowerCase();
  if (format !== "csv") return new NextResponse("Only CSV supported in MVP", { status: 400 });

  const items = await prisma.violation.findMany({
    orderBy: { occurredAt: "desc" },
    take: 5000,
  });

  const header = [
    "id",
    "occurredAt",
    "plate",
    "violationType",
    "confidence",
    "status",
    "penaltyDzd",
    "cameraId",
  ].join(",");

  const rows = items.map((v) =>
    [
      v.id,
      v.occurredAt.toISOString(),
      v.plateNormalized,
      v.violationType,
      v.confidence.toFixed(4),
      v.status,
      v.penaltyDzd,
      v.cameraId ?? "",
    ]
      .map(csvEscape)
      .join(","),
  );

  const body = [header, ...rows].join("\n");

  const adminId = (session as any).userId as string | undefined;
  await prisma.auditEvent.create({
    data: {
      userId: adminId ?? null,
      action: "EXPORT",
      entity: "Violation",
      metadata: { format: "csv", count: items.length },
    },
  });

  return new NextResponse(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=\"saferoad-violations.csv\"",
    },
  });
}

function csvEscape(value: unknown) {
  const s = String(value ?? "");
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

