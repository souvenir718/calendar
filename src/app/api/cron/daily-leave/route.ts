import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toDateOnly, toYmd } from "@/lib/date";
import { isLeaveCategory, notifySlackDailyLeave } from "@/lib/slack";

export const runtime = "nodejs";

const DAY_MS = 24 * 60 * 60 * 1000;

const findSchedulesOn = (ymd: string) => {
  const day = toDateOnly(ymd);
  return prisma.schedule.findMany({
    where: {
      date: { lte: day },
      OR: [{ endDate: { gte: day } }, { endDate: null, date: day }],
    },
    orderBy: [{ title: "asc" }],
  });
};

type Rows = Awaited<ReturnType<typeof findSchedulesOn>>;

const toLeaves = (rows: Rows) =>
  rows.flatMap((r) =>
    isLeaveCategory(r.category) ? [{ name: r.title, category: r.category }] : [],
  );

const addDays = (ymd: string, n: number) =>
  toYmd(new Date(toDateOnly(ymd).getTime() + n * DAY_MS));

// 다음 근무일: 주말·공휴일(HOLIDAY 일정) 건너뜀. 연휴 대비 2주까지 탐색
const findNextWorkday = async (ymd: string) => {
  const from = toDateOnly(addDays(ymd, 1));
  const to = toDateOnly(addDays(ymd, 14));
  const holidays = await prisma.schedule.findMany({
    where: {
      category: "HOLIDAY",
      date: { lte: to },
      OR: [{ endDate: { gte: from } }, { endDate: null, date: { gte: from } }],
    },
    select: { date: true, endDate: true },
  });
  const isHoliday = (d: string) =>
    holidays.some((h) => {
      const start = toYmd(h.date);
      const end = h.endDate ? toYmd(h.endDate) : start;
      return start <= d && d <= end;
    });

  for (let i = 1; i <= 14; i++) {
    const d = addDays(ymd, i);
    if (![0, 6].includes(toDateOnly(d).getUTCDay()) && !isHoliday(d)) return d;
  }
  return null; // shortcut: 2주 넘는 연휴는 리마인드 생략
};

// Vercel Cron이 평일 09시대(KST)에 호출
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const today = toYmd(new Date(Date.now() + 9 * 60 * 60 * 1000)); // KST
  const todayRows = await findSchedulesOn(today);
  if (todayRows.some((r) => r.category === "HOLIDAY")) {
    return NextResponse.json({ sent: false, reason: "holiday" });
  }

  const next = await findNextWorkday(today);
  const todayLeaves = toLeaves(todayRows);
  const nextLeaves = next ? toLeaves(await findSchedulesOn(next)) : [];

  if (todayLeaves.length === 0 && nextLeaves.length === 0) {
    return NextResponse.json({ sent: false, reason: "no-leave" });
  }

  await notifySlackDailyLeave({
    today: { date: today, leaves: todayLeaves },
    next: { date: next ?? today, leaves: nextLeaves },
  });
  return NextResponse.json({
    sent: true,
    count: todayLeaves.length,
    nextCount: nextLeaves.length,
  });
}
