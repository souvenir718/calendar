export const runtime = "nodejs";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  getCachedSchedules,
  SCHEDULES_CACHE_TAG,
} from "@/lib/scheduleCache";
import {
  parseYearMonthParams,
  validateCreateSchedulePayload,
} from "@/lib/validation";

// GET /api/schedules
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const parsedParams = parseYearMonthParams(
      searchParams.get("year"),
      searchParams.get("month"),
    );

    if (!parsedParams.ok) {
      return new NextResponse(parsedParams.error, { status: 400 });
    }

    const schedules = await getCachedSchedules(
      parsedParams.data.year,
      parsedParams.data.month,
    );

    return NextResponse.json(schedules);
  } catch (e) {
    console.error("GET /api/schedules error", e);
    return new NextResponse("서버 오류", { status: 500 });
  }
}

// POST /api/schedules
export async function POST(req: Request) {
  try {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return new NextResponse("올바른 JSON 형식이 아닙니다.", { status: 400 });
    }

    const parsed = validateCreateSchedulePayload(rawBody);
    if (!parsed.ok) {
      return new NextResponse(parsed.error, { status: 400 });
    }

    const { prisma } = await import("@/lib/prisma");
    const { isLeaveCategory, notifySlackLeave } = await import("@/lib/slack");
    const { toDateOnly, toYmd } = await import("@/lib/date");

    const {
      date,
      endDate,
      time,
      description,
      category,
      employeeId,
      sendSlack,
    } = parsed.data;
    const isLeave = isLeaveCategory(category);
    const resolvedEmployeeId = isLeave ? employeeId : null;
    let title = parsed.data.title;

    if (resolvedEmployeeId && isLeave) {
      const employee = await prisma.employee.findUnique({
        where: { id: resolvedEmployeeId },
      });
      if (!employee) {
        return new NextResponse("사원을 찾을 수 없습니다.", { status: 400 });
      }
      if (employee.resignedAt) {
        return new NextResponse("퇴사한 사원입니다.", { status: 400 });
      }
      title = employee.name;
    }

    if (!title) {
      return new NextResponse("title은 필수입니다.", { status: 400 });
    }

    const created = await prisma.schedule.create({
      data: {
        title,
        description,
        date: toDateOnly(date),
        endDate: endDate ? toDateOnly(endDate) : null,
        time,
        category,
        employeeId: resolvedEmployeeId,
      },
    });

    // 휴가/반차 등록 시 슬랙 알림
    if (isLeaveCategory(created.category) && sendSlack !== false) {
      await notifySlackLeave({
        title: created.title,
        date: toYmd(created.date),
        endDate: created.endDate ? toYmd(created.endDate) : undefined,
        category: created.category,
      });
    }

    revalidateTag(SCHEDULES_CACHE_TAG, { expire: 0 });

    return NextResponse.json(
      {
        ...created,
        description: created.description ?? undefined,
        time: created.time ?? undefined,
        date: toYmd(created.date),
        endDate: created.endDate ? toYmd(created.endDate) : undefined,
      },
      { status: 201 },
    );
  } catch (e) {
    console.error("POST /api/schedules error", e);
    return new NextResponse("서버 오류", { status: 500 });
  }
}
