import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notifySlackReminder } from "@/lib/slack";
import { toYmd } from "@/lib/date";
import { parsePositiveIntId } from "@/lib/validation";

export const runtime = "nodejs";

const REMIND_COOLDOWN_MS = 60 * 1000;
const lastRemindedAt = new Map<number, number>();

function pruneExpiredCooldowns(now: number) {
  for (const [id, timestamp] of lastRemindedAt) {
    if (now - timestamp >= REMIND_COOLDOWN_MS) {
      lastRemindedAt.delete(id);
    }
  }
}

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const scheduleId = parsePositiveIntId(id);

    if (scheduleId === null) {
      return new NextResponse("Invalid ID", { status: 400 });
    }

    const now = Date.now();
    pruneExpiredCooldowns(now);
    const previous = lastRemindedAt.get(scheduleId);
    if (previous !== undefined && now - previous < REMIND_COOLDOWN_MS) {
      const retryAfterSec = Math.ceil(
        (REMIND_COOLDOWN_MS - (now - previous)) / 1000,
      );
      return new NextResponse(
        `이미 리마인드를 전송했습니다. ${retryAfterSec}초 후 다시 시도해주세요.`,
        {
          status: 429,
          headers: { "Retry-After": String(retryAfterSec) },
        },
      );
    }

    const schedule = await prisma.schedule.findUnique({
      where: { id: scheduleId },
    });

    if (!schedule) {
      return new NextResponse("Schedule not found", { status: 404 });
    }

    lastRemindedAt.set(scheduleId, now);

    try {
      await notifySlackReminder({
        title: schedule.title,
        date: toYmd(schedule.date),
        endDate: schedule.endDate ? toYmd(schedule.endDate) : undefined,
        category: schedule.category || "OTHER",
      });
    } catch (err) {
      lastRemindedAt.delete(scheduleId);
      throw err;
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("Slack reminder error", e);
    return new NextResponse("Internal API Error", { status: 500 });
  }
}
