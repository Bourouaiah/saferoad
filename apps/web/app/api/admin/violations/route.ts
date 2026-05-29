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
  const plate = url.searchParams.get("plate") ?? undefined;
  const status = url.searchParams.get("status") ?? undefined;
  const type = url.searchParams.get("type") ?? undefined;
  const take = Math.min(parseInt(url.searchParams.get("take") ?? "50", 10), 100);

  const items = await prisma.violation.findMany({
    where: {
      ...(plate ? { plateNormalized: plate } : {}),
      ...(status ? { status: status as any } : {}),
      ...(type ? { violationType: type as any } : {}),
    },
    orderBy: { occurredAt: "desc" },
    take,
  });

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const [todayTotal, unpaid, paid] = await Promise.all([
    prisma.violation.count({ where: { occurredAt: { gte: todayStart, lte: todayEnd } } }),
    prisma.violation.count({ where: { status: "UNPAID" as any } }),
    prisma.violation.count({ where: { status: "PAID" as any } }),
  ]);

  return NextResponse.json({
    items,
    stats: { todayTotal, unpaid, paid },
  });
}

