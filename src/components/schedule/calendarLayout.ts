import type { Schedule } from "@/types/schedule";
import { getCategoryMeta } from "@/constants/categories";

export type CalendarCell = {
  date: Date | null;
  key: string | null;
};

export type MultiDaySchedule = {
  schedule: Schedule;
  start: Date;
  end: Date;
};

export type WeekSegment = {
  schedule: Schedule;
  startCol: number;
  endCol: number;
  row: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
};

export type WeekLayout = {
  barRows: number;
  segments: WeekSegment[];
  reservedRows: number[];
  visibleMultiDayCounts: number[];
};

export const MAX_VISIBLE_SCHEDULE_ROWS = 3;
export const SCHEDULE_BAR_HEIGHT = 20;
export const SCHEDULE_BAR_GAP = 3;
// 셀 위 여백과 날짜 줄(30px) + 아래 여백(2px)
const CELL_BASE_HEIGHT = 32;
// "+ N개 더" 줄: 간격 3px + 위 여백 2px + 글자 10px
const MORE_LINK_HEIGHT = 15;

export function getCalendarCategoryClasses(category?: Schedule["category"]) {
  return `${getCategoryMeta(category).cardClassName} hover:brightness-95`;
}

export function getSpanBarClasses(
  category: Schedule["category"],
  continuesBefore: boolean,
  continuesAfter: boolean,
) {
  const radiusClass =
    continuesBefore && continuesAfter
      ? "rounded-none"
      : continuesBefore
        ? "rounded-l-none rounded-r"
        : continuesAfter
          ? "rounded-l rounded-r-none"
          : "rounded";

  return `${getCalendarCategoryClasses(category)} ${radiusClass} shadow-none`;
}

function parseDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function maxDate(left: Date, right: Date) {
  return left.getTime() >= right.getTime() ? left : right;
}

function minDate(left: Date, right: Date) {
  return left.getTime() <= right.getTime() ? left : right;
}

function getDateRangeDays(start: Date, end: Date) {
  const days: Date[] = [];

  for (
    let current = new Date(start.getTime());
    current.getTime() <= end.getTime();
    current.setDate(current.getDate() + 1)
  ) {
    days.push(new Date(current.getTime()));
  }

  return days;
}

export function buildCalendarWeeks(
  year: number,
  monthIndex: number,
): CalendarCell[][] {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startWeekday = firstDay.getDay();
  const weeks: CalendarCell[][] = [];
  let currentWeek: CalendarCell[] = [];

  for (let index = 0; index < startWeekday; index++) {
    currentWeek.push({ date: null, key: null });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, monthIndex, day);
    currentWeek.push({ date, key: formatDateKey(date) });

    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push({ date: null, key: null });
    }
    weeks.push(currentWeek);
  }

  return weeks;
}

export function groupSchedulesByDate(schedules: Schedule[]) {
  const allSchedulesByDate = new Map<string, Schedule[]>();
  const listSchedulesByDate = new Map<string, Schedule[]>();
  const multiDaySchedules: MultiDaySchedule[] = [];

  for (const schedule of schedules) {
    const start = parseDate(schedule.date);
    const end = schedule.endDate ? parseDate(schedule.endDate) : start;
    const realEnd = end.getTime() < start.getTime() ? start : end;
    const isMultiDay = realEnd.getTime() > start.getTime();

    if (isMultiDay) {
      multiDaySchedules.push({
        schedule,
        start,
        end: realEnd,
      });
    }

    for (const date of getDateRangeDays(start, realEnd)) {
      const key = formatDateKey(date);
      const allList = allSchedulesByDate.get(key) ?? [];
      allList.push(schedule);
      allSchedulesByDate.set(key, allList);

      if (!isMultiDay) {
        const visibleList = listSchedulesByDate.get(key) ?? [];
        visibleList.push(schedule);
        listSchedulesByDate.set(key, visibleList);
      }
    }
  }

  return {
    allSchedulesByDate,
    listSchedulesByDate,
    multiDaySchedules,
  };
}

export function buildWeekLayouts(
  weeks: CalendarCell[][],
  multiDaySchedules: MultiDaySchedule[],
): WeekLayout[] {
  return weeks.map((week) => {
    const firstCol = week.findIndex((cell) => cell.date);
    const lastCol = week.findLastIndex((cell) => cell.date);

    if (firstCol === -1 || lastCol === -1) {
      return {
        barRows: 0,
        segments: [],
        reservedRows: Array(7).fill(0),
        visibleMultiDayCounts: Array(7).fill(0),
      };
    }

    const weekStart = week[firstCol].date!;
    const weekEnd = week[lastCol].date!;
    const rawSegments = multiDaySchedules
      .map((item) => {
        const overlapStart = maxDate(item.start, weekStart);
        const overlapEnd = minDate(item.end, weekEnd);

        if (overlapStart.getTime() > overlapEnd.getTime()) {
          return null;
        }

        const startKey = formatDateKey(overlapStart);
        const endKey = formatDateKey(overlapEnd);
        const startCol = week.findIndex((cell) => cell.key === startKey);
        const endCol = week.findIndex((cell) => cell.key === endKey);

        if (startCol === -1 || endCol === -1) {
          return null;
        }

        return {
          schedule: item.schedule,
          startCol,
          endCol,
          continuesBefore: item.start.getTime() < weekStart.getTime(),
          continuesAfter: item.end.getTime() > weekEnd.getTime(),
        };
      })
      .filter(
        (segment): segment is Omit<WeekSegment, "row"> => segment !== null,
      )
      .sort((left, right) => {
        if (left.startCol !== right.startCol) {
          return left.startCol - right.startCol;
        }

        const leftSpan = left.endCol - left.startCol;
        const rightSpan = right.endCol - right.startCol;

        if (leftSpan !== rightSpan) {
          return rightSpan - leftSpan;
        }

        return left.schedule.id - right.schedule.id;
      });

    const rowEndColumns: number[] = [];
    const segments = rawSegments.map((segment) => {
      let row = 0;
      while (
        rowEndColumns[row] !== undefined &&
        segment.startCol <= rowEndColumns[row]
      ) {
        row += 1;
      }

      rowEndColumns[row] = segment.endCol;

      return {
        ...segment,
        row,
      };
    });

    const visibleSegments = segments.filter(
      (segment) => segment.row < MAX_VISIBLE_SCHEDULE_ROWS,
    );
    const reservedRowsByColumn = Array<number>(7).fill(0);
    const visibleMultiDayCountByColumn = Array<number>(7).fill(0);

    for (const segment of visibleSegments) {
      for (
        let column = segment.startCol;
        column <= segment.endCol;
        column++
      ) {
        reservedRowsByColumn[column] = Math.max(
          reservedRowsByColumn[column],
          segment.row + 1,
        );
        visibleMultiDayCountByColumn[column] += 1;
      }
    }

    return {
      barRows: Math.min(rowEndColumns.length, MAX_VISIBLE_SCHEDULE_ROWS),
      segments: visibleSegments,
      reservedRows: reservedRowsByColumn,
      visibleMultiDayCounts: visibleMultiDayCountByColumn,
    };
  });
}

/** 그 주의 일정이 잘리지 않고 모두 보이는 최소 높이(px) */
export function getWeekMinHeight(
  week: CalendarCell[],
  layout: WeekLayout,
  allSchedulesByDate: Map<string, Schedule[]>,
  listSchedulesByDate: Map<string, Schedule[]>,
) {
  return Math.max(
    ...week.map(({ key }, column) => {
      const total = key ? (allSchedulesByDate.get(key)?.length ?? 0) : 0;
      const singles = key ? (listSchedulesByDate.get(key)?.length ?? 0) : 0;
      const reserved = layout.reservedRows[column];
      const visibleSingles = Math.min(
        singles,
        MAX_VISIBLE_SCHEDULE_ROWS - reserved,
      );
      // 일정이 없는 주도 막대 한 줄 높이는 확보한다
      const rows = Math.max(1, reserved + visibleSingles);
      const hasHidden =
        total > layout.visibleMultiDayCounts[column] + visibleSingles;

      return (
        CELL_BASE_HEIGHT +
        rows * SCHEDULE_BAR_HEIGHT +
        (rows - 1) * SCHEDULE_BAR_GAP +
        (hasHidden ? MORE_LINK_HEIGHT : 0)
      );
    }),
  );
}
