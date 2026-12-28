import type { CalendarTheme } from "@/constants/calendarTheme";
import { buildCalendarWeeks } from "./calendarLayout";

type ScheduleCalendarSkeletonProps = {
  year: number;
  month: number;
  calendarTheme?: CalendarTheme;
};

type SkeletonPalette = {
  surface: string;
  chip: string;
  softChip: string;
  weekdayBar: string;
  gridBg: string;
  cellBg: string;
};

const SKELETON_PALETTE: Record<CalendarTheme, SkeletonPalette> = {
  default: {
    surface: "bg-white dark:bg-slate-800",
    chip: "bg-gray-200 dark:bg-slate-700",
    softChip: "bg-gray-100 dark:bg-slate-700",
    weekdayBar:
      "bg-gray-50 border-gray-200 dark:bg-slate-900/50 dark:border-slate-700",
    gridBg:
      "bg-gray-200 dark:bg-slate-700 border-gray-200 dark:border-slate-700",
    cellBg: "bg-white dark:bg-slate-800",
  },
  christmas: {
    surface: "bg-transparent",
    chip: "bg-[#E2EDE6] dark:bg-[#2F413A]",
    softChip: "bg-[#EDF5F0] dark:bg-[#283731]",
    weekdayBar:
      "bg-[#EDF5F0] border-[#D4E4DA] dark:bg-[#23312C]/85 dark:border-[#354A41]",
    gridBg:
      "bg-[#DDE8E0] dark:bg-[#32463E] border-[#DDE8E0] dark:border-[#32463E]",
    cellBg: "bg-white dark:bg-[#212D28]",
  },
  redSheep: {
    surface: "bg-transparent",
    chip: "bg-[#F2DFD8] dark:bg-[#3B3539]",
    softChip: "bg-[#FAF0EC] dark:bg-[#332E32]",
    weekdayBar:
      "bg-[#FAF0EC] border-[#EBD4CC] dark:bg-[#2D282B]/85 dark:border-[#40393D]",
    gridBg:
      "bg-[#EBD5CE] dark:bg-[#3C363A] border-[#EBD5CE] dark:border-[#3C363A]",
    cellBg: "bg-white dark:bg-[#2A2629]",
  },
};

export function ScheduleCalendarSkeleton({
  year,
  month,
  calendarTheme = "default",
}: ScheduleCalendarSkeletonProps) {
  const palette = SKELETON_PALETTE[calendarTheme];
  const weekCount = buildCalendarWeeks(year, month - 1).length;

  return (
    <div
      className={`flex-1 min-h-0 flex flex-col gap-1.5 animate-pulse ${palette.surface}`}
    >
      {/* 달력 헤더 스켈레톤 */}
      <div className="flex items-center justify-between mb-1 gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className={`w-12 h-6 rounded-full ${palette.chip}`} />
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-full ${palette.chip}`} />
          <div className={`w-24 h-6 rounded ${palette.chip}`} />
          <div className={`w-7 h-7 rounded-full ${palette.chip}`} />
        </div>
        <div className="w-16" />
      </div>

      {/* 요일 헤더 스켈레톤 */}
      <div
        className={`grid grid-cols-7 text-center rounded-md border shrink-0 ${palette.weekdayBar}`}
      >
        {[...Array(7)].map((_, i) => (
          <div key={i} className="flex justify-center py-1">
            <div className={`w-4 h-4 rounded ${palette.chip}`} />
          </div>
        ))}
      </div>

      {/* 달력 바디 스켈레톤 (실제 달력과 같은 주 수) */}
      <div
        className={`flex-1 min-h-0 grid grid-cols-7 gap-[2px] border rounded-md overflow-hidden ${palette.gridBg}`}
        style={{ gridTemplateRows: `repeat(${weekCount}, minmax(0, 1fr))` }}
      >
        {[...Array(weekCount)].map((_, weekIndex) =>
          [...Array(7)].map((_, dayIndex) => (
            <div
              key={`${weekIndex}-${dayIndex}`}
              className={`min-h-0 p-1 ${palette.cellBg}`}
            >
              {/* 날짜 숫자 위치 홀더 */}
              <div className="flex justify-between mb-1">
                <div className={`w-5 h-5 rounded-full ${palette.softChip}`} />
              </div>
              {/* 일정 바 홀더 */}
              <div className="hidden sm:block space-y-1 mt-1">
                <div className={`h-4 rounded w-3/4 ${palette.softChip}`} />
                <div className={`h-4 rounded w-1/2 ${palette.softChip}`} />
              </div>
              <div className="block sm:hidden space-y-[1px] mt-1">
                <div className={`h-[10px] rounded w-full ${palette.softChip}`} />
                <div className={`h-[10px] rounded w-2/3 ${palette.softChip}`} />
              </div>
            </div>
          )),
        )}
      </div>
    </div>
  );
}
