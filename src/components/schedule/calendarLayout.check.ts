// 실행: npx tsx src/components/schedule/calendarLayout.check.ts
import assert from "node:assert/strict";
import type { Schedule } from "@/types/schedule";
import {
  buildCalendarWeeks,
  buildWeekLayouts,
  getWeekMinHeight,
  groupSchedulesByDate,
} from "./calendarLayout";

let id = 0;
const schedule = (date: string, endDate = date): Schedule => ({
  id: ++id,
  title: "t",
  date,
  endDate,
  createdAt: date,
  updatedAt: date,
});

function heights(year: number, month: number, schedules: Schedule[]) {
  const weeks = buildCalendarWeeks(year, month - 1);
  const grouped = groupSchedulesByDate(schedules);
  const layouts = buildWeekLayouts(weeks, grouped.multiDaySchedules);
  return weeks.map((week, index) =>
    getWeekMinHeight(
      week,
      layouts[index],
      grouped.allSchedulesByDate,
      grouped.listSchedulesByDate,
    ),
  );
}

// 주 수: 2026-02는 4주, 2026-12는 5주, 2027-01은 6주
assert.equal(heights(2026, 2, []).length, 4);
assert.equal(heights(2027, 1, []).length, 6);
assert.deepEqual(heights(2026, 12, []), [52, 52, 52, 52, 52]);

// 기간 일정 1개 + 하루 일정 2개 = 3줄
assert.equal(
  heights(2026, 12, [
    schedule("2026-12-16", "2026-12-18"),
    schedule("2026-12-18"),
    schedule("2026-12-18"),
  ])[2],
  98,
);

// 4개 이상이면 3줄 + "N개 더" 줄
const four = (end?: string) =>
  Array.from({ length: 4 }, () => schedule("2026-12-08", end));
assert.equal(heights(2026, 12, four())[1], 113);
assert.equal(heights(2026, 12, four("2026-12-09"))[1], 113);

console.log("calendarLayout check ok");
