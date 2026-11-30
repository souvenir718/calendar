import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toDateOnly, toYmd } from "@/lib/date";
import { isLeaveCategory, notifySlackDailyLeave } from "@/lib/slack";

export const runtime = "nodejs";

// Vercel Cron이 평일 09시대(KST)에 호출
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const today = toYmd(new Date(Date.now() + 9 * 60 * 60 * 1000)); // KST
  const todayDate = toDateOnly(today);

  const rows = await prisma.schedule.findMany({
    where: {
      date: { lte: todayDate },
      OR: [{ endDate: { gte: todayDate } }, { endDate: null, date: todayDate }],
    },
    orderBy: [{ title: "asc" }],
  });

  if (rows.some((r) => r.category === "HOLIDAY")) {
    return NextResponse.json({ sent: false, reason: "holiday" });
  }

  const leaves = rows.flatMap((r) =>
    isLeaveCategory(r.category) ? [{ name: r.title, category: r.category }] : [],
  );

  if (leaves.length === 0) {
    return NextResponse.json({ sent: false, reason: "no-leave" });
  }

  await notifySlackDailyLeave({ date: today, leaves });
  return NextResponse.json({ sent: true, count: leaves.length });
}
