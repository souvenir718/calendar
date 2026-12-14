export const runtime = "nodejs";

// app/api/schedules/[id]/route.ts
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { SCHEDULES_CACHE_TAG } from "@/lib/scheduleCache";
import { isLeaveCategory, notifySlackLeave } from "@/lib/slack";
import { toDateOnly, toYmd } from "@/lib/date";
import {
  parsePositiveIntId,
  validateUpdateSchedulePayload,
} from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/schedules/:id
export async function PATCH(req: Request, context: Ctx) {
  try {
    const { id: rawId } = await context.params;
    const id = parsePositiveIntId(rawId);

    if (id === null) {
      return new NextResponse("Invalid id", { status: 400 });
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return new NextResponse("올바른 JSON 형식이 아닙니다.", { status: 400 });
    }

    const parsed = validateUpdateSchedulePayload(rawBody);
    if (!parsed.ok) {
      return new NextResponse(parsed.error, { status: 400 });
    }

    const existing = await prisma.schedule.findUnique({
      where: { id },
    });

    if (!existing) {
      return new NextResponse("Not found", { status: 404 });
    }

    const body = parsed.data;
    const nextCategory = body.category ?? existing.category;
    const nextIsLeave = isLeaveCategory(nextCategory);

    const nextDate = body.date ?? toYmd(existing.date);
    const nextEndDate =
      body.endDate !== undefined
        ? body.endDate
        : existing.endDate
          ? toYmd(existing.endDate)
          : null;

    if (nextEndDate && nextEndDate < nextDate) {
      return new NextResponse("종료일은 시작일보다 앞설 수 없습니다.", {
        status: 400,
      });
    }

    let employeeId = body.employeeId;
    if (!nextIsLeave) {
      employeeId = null;
    }

    let title = body.title;

    if (employeeId && nextIsLeave) {
      const employee = await prisma.employee.findUnique({
        where: { id: employeeId },
      });
      if (!employee) {
        return new NextResponse("사원을 찾을 수 없습니다.", { status: 400 });
      }
      // 이미 연결된 퇴사자 일정의 날짜·설명 수정은 허용, 퇴사자로 새로 바꾸는 것만 막는다
      if (employee.resignedAt && employeeId !== existing.employeeId) {
        return new NextResponse("퇴사한 사원입니다.", { status: 400 });
      }
      title = employee.name;
    }

    const updated = await prisma.schedule.update({
      where: { id },
      data: {
        // 필드가 없으면 업데이트하지 않도록 undefined 유지, null은 삭제
        title,
        description: body.description,
        time: body.time,
        category: body.category,
        date: body.date ? toDateOnly(body.date) : undefined,
        endDate:
          body.endDate === null
            ? null
            : body.endDate
              ? toDateOnly(body.endDate)
              : undefined,
        employeeId,
      },
    });

    const existingEndYmd = existing.endDate ? toYmd(existing.endDate) : null;
    const updatedEndYmd = updated.endDate ? toYmd(updated.endDate) : null;
    const hasLeaveScheduleChanged =
      existing.category !== updated.category ||
      existing.title !== updated.title ||
      toYmd(existing.date) !== toYmd(updated.date) ||
      existingEndYmd !== updatedEndYmd;

    // 휴가 핵심 정보(유형·사원·날짜)가 변경된 경우에만 슬랙 알림
    if (
      isLeaveCategory(updated.category) &&
      body.sendSlack !== false &&
      hasLeaveScheduleChanged
    ) {
      await notifySlackLeave({
        title: updated.title,
        date: toYmd(updated.date),
        endDate: updated.endDate ? toYmd(updated.endDate) : undefined,
        isUpdated: true,
        category: updated.category,
      });
    }

    revalidateTag(SCHEDULES_CACHE_TAG, { expire: 0 });

    return NextResponse.json({
      ...updated,
      description: updated.description ?? undefined,
      time: updated.time ?? undefined,
      date: toYmd(updated.date),
      endDate: updated.endDate ? toYmd(updated.endDate) : undefined,
    });
  } catch (e: unknown) {
    // Prisma: record not found
    if (e instanceof PrismaClientKnownRequestError && e.code === "P2025") {
      return new NextResponse("Not found", { status: 404 });
    }
    console.error("PATCH /api/schedules/[id] error", e);
    return new NextResponse("서버 오류", { status: 500 });
  }
}

// DELETE /api/schedules/:id
export async function DELETE(_req: Request, context: Ctx) {
  try {
    const { id: rawId } = await context.params;
    const id = parsePositiveIntId(rawId);

    if (id === null) {
      return new NextResponse("Invalid id", { status: 400 });
    }

    const result = await prisma.schedule.deleteMany({ where: { id } });

    if (result.count === 0) {
      return new NextResponse("Not found", { status: 404 });
    }

    revalidateTag(SCHEDULES_CACHE_TAG, { expire: 0 });

    return new NextResponse(null, { status: 204 });
  } catch (e: unknown) {
    if (e instanceof PrismaClientKnownRequestError && e.code === "P2025") {
      return new NextResponse("Not found", { status: 404 });
    }
    console.error("DELETE /api/schedules/[id] error", e);
    return new NextResponse("서버 오류", { status: 500 });
  }
}
