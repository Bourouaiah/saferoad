import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { isAdminRole } from "@/lib/auth/roles";

const BodySchema = z.object({
  to_status: z.enum(["paid", "under_review", "dismissed"]),
  reason: z.string().max(200).optional(),
  note: z.string().max(2000).optional(),
});

function mapStatus(s: "paid" | "under_review" | "dismissed") {
  if (s === "paid") return "PAID";
  if (s === "under_review") return "UNDER_REVIEW";
  return "DISMISSED";
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });
  const role = (session as any).role as string | undefined;
  if (!isAdminRole(role as any)) return new NextResponse("Forbidden", { status: 403 });

  const { id } = await ctx.params;

  const json = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const adminId = (session as any).userId as string | undefined;
  const toStatus = mapStatus(parsed.data.to_status);

  const updated = await prisma.$transaction(async (tx) => {
    const before = await tx.violation.findUnique({ where: { id } });
    if (!before) throw new Error("not_found");

    const v = await tx.violation.update({
      where: { id },
      data: {
        status: toStatus as any,
        reviewedByAdminId: adminId ?? null,
      },
    });

    await tx.violationAction.create({
      data: {
        violationId: id,
        adminId: adminId ?? null,
        fromStatus: before.status,
        toStatus: v.status,
        reason: parsed.data.reason,
        note: parsed.data.note,
      },
    });

    await tx.auditEvent.create({
      data: {
        userId: adminId ?? null,
        action: "ADMIN_STATUS_CHANGE",
        entity: "Violation",
        entityId: id,
        metadata: { from: before.status, to: v.status, reason: parsed.data.reason },
      },
    });

    return v;
  });

  return NextResponse.json({ violation_id: updated.id, new_status: updated.status });
}

