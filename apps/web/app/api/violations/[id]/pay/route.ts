import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { emailProvider } from "@/lib/notifications/email";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  const userId = (session as any).userId as string | undefined;
  const role = (session as any).role as string | undefined;
  if (!userId || role !== "DRIVER") return new NextResponse("Forbidden", { status: 403 });

  const { id } = await ctx.params;

  const result = await prisma.$transaction(async (tx) => {
    const v = await tx.violation.findUnique({ where: { id } });
    if (!v || v.driverId !== userId) throw new Error("not_found");
    if (v.status === ("PAID" as any)) {
      return { violation: v, paymentId: null, status: "succeeded" as const };
    }

    const payment = await tx.payment.create({
      data: {
        violationId: v.id,
        amountDzd: v.penaltyDzd,
        provider: "SIMULATED" as any,
        status: "succeeded",
        paidAt: new Date(),
      },
    });

    const updated = await tx.violation.update({
      where: { id: v.id },
      data: { status: "PAID" as any },
    });

    return { violation: updated, paymentId: payment.id, status: "succeeded" as const };
  });

  // Best-effort receipt email (if user has email)
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.email) {
    await emailProvider().send({
      to: user.email,
      subject: "SafeRoad: Payment receipt",
      text: `Payment succeeded for violation ${id}. Amount: ${result.violation.penaltyDzd} DZD.`,
    });
  }

  return NextResponse.json({
    payment_id: result.paymentId,
    violation_id: id,
    status: result.status,
  });
}

