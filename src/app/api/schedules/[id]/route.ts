export const runtime = "nodejs";

// app/api/schedules/[id]/route.ts
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { SCHEDULES_CACHE_TAG } from "@/lib/scheduleCache";
import { isLeaveCategory, notifySlackLeave } from "@/lib/slack";
import { toDateOnly, toYmd } from "@/lib/date";

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/schedules/:id
export async function PATCH(req: Request, context: Ctx) {
  try {
    const { id: rawId } = await context.params;
    const id = Number(rawId);

    if (!Number.isFinite(id)) {
      return new NextResponse("Invalid id", { status: 400 });
    }

    const existing = await prisma.schedule.findUnique({
      where: { id },
    });

    if (!existing) {
      return new NextResponse("Not found", { status: 404 });
    }

    const body = await req.json();
    const nextCategory = body.category ?? existing.category;
    const nextIsLeave = isLeaveCategory(nextCategory);

    let employeeId =
      body.employeeId === null
        ? null
        : body.employeeId
          ? Number(body.employeeId)
          : undefined;

    if (!nextIsLeave) {
      employeeId = null;
    }

    let title = body.title ?? undefined;

    if (employeeId && nextIsLeave) {
      const employee = await prisma.employee.findUnique({
        where: { id: employeeId },
      });
      if (!employee) {
        return new NextResponse("사원을 찾을 수 없습니다.", { status: 400 });
      }
      title = employee.name;
    }

    const normalizeNullableText = (value: unknown) => {
      if (value === undefined) return undefined;
      if (value === null) return null;
      if (typeof value === "string") {
        const trimmed = value.trim();
        return trimmed.length > 0 ? trimmed : null;
      }
      return undefined;
    };

    const updated = await prisma.schedule.update({
      where: { id },
      data: {
        // 필드가 없으면 업데이트하지 않도록 undefined 유지, null/빈 문자열은 삭제(null)
        title,
        description: normalizeNullableText(body.description),
        time: normalizeNullableText(body.time),
        category: body.category ?? undefined,
        date: body.date ? toDateOnly(body.date) : undefined,
        endDate:
          body.endDate === null || body.endDate === ""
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
    console.error(e);
    return new NextResponse("서버 오류", { status: 500 });
  }
}

// DELETE /api/schedules/:id
export async function DELETE(_req: Request, context: Ctx) {
  try {
    const { id: rawId } = await context.params;
    const id = Number(rawId);

    if (!Number.isFinite(id)) {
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
    console.error(e);
    return new NextResponse("서버 오류", { status: 500 });
  }
}
