"use client";

import { memo, useMemo, useState } from "react";
import type { Schedule } from "@/types/schedule";
import { getCategoryPrefix } from "@/constants/categories";
import type { CalendarTheme } from "@/constants/calendarTheme";
import { getSeoulDateKey } from "@/lib/date";
import { useSeoulToday } from "@/hooks/useSeoulToday";
import {
  buildCalendarWeeks,
  buildWeekLayouts,
  getCalendarCategoryClasses,
  getSpanBarClasses,
  getWeekMinHeight,
  groupSchedulesByDate,
  MAX_VISIBLE_SCHEDULE_ROWS,
  SCHEDULE_BAR_GAP,
  SCHEDULE_BAR_HEIGHT,
} from "./calendarLayout";
import { MobileScheduleView } from "./MobileScheduleView";
import {
  ChristmasTreeIcon,
  HolidaySparkleIcon,
} from "@/components/christmas/ChristmasAtmosphere";
import {
  NewYearSparkleIcon,
  RedSheepMiniIcon,
} from "@/components/red-sheep/RedSheepAtmosphere";

export type ScheduleCalendarProps = {
  schedules: Schedule[];
  year: number;
  month: number;
  calendarTheme?: CalendarTheme;
  onScheduleClick: (schedule: Schedule) => void;
  onDateClick?: (date: string) => void;
  onMonthChange: (year: number, month: number) => void;
  onDateCountClick?: (date: string) => void;
};

type CalendarThemeStyles = {
  surface: string;
  navButton: string;
  monthLabel: string;
  weekdayBar: string;
  sundayHeader: string;
  saturdayHeader: string;
  gridBorder: string;
  emptyCell: string;
  cellSurface: string;
  todayPill: string;
  sundayNumber: string;
  saturdayNumber: string;
  weekdayNumber: string;
  cellFocusRing: string;
  countBadge: string;
  moreLink: string;
};

const CALENDAR_THEME_STYLES: Record<CalendarTheme, CalendarThemeStyles> = {
  default: {
    surface: "bg-white dark:bg-slate-800",
    navButton:
      "border-gray-300 bg-white hover:bg-gray-100 text-gray-700 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-600",
    monthLabel: "text-slate-800 dark:text-slate-100",
    weekdayBar:
      "bg-gray-50 border-gray-200 text-gray-600 dark:bg-slate-900/50 dark:border-slate-700 dark:text-slate-400",
    sundayHeader: "text-red-500 dark:text-red-400 font-semibold",
    saturdayHeader: "text-blue-500 dark:text-blue-400 font-semibold",
    gridBorder:
      "bg-gray-200 dark:bg-slate-700 border-gray-200 dark:border-slate-700",
    emptyCell: "bg-gray-50 dark:bg-slate-900/50",
    cellSurface:
      "bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700/50",
    todayPill: "bg-indigo-600 text-white",
    sundayNumber: "text-red-500 dark:text-red-400",
    saturdayNumber: "text-blue-500 dark:text-blue-400",
    weekdayNumber: "text-gray-500 dark:text-gray-400",
    cellFocusRing: "focus-visible:ring-indigo-500",
    countBadge:
      "text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30",
    moreLink:
      "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200",
  },
  christmas: {
    surface: "bg-transparent",
    navButton:
      "border-[#BDD5C6] bg-[#EDF5F0] hover:bg-[#DFEDE4] text-[#174632] dark:bg-[#24342E] dark:border-[#385046] dark:text-[#DCECE4] dark:hover:bg-[#2E423A]",
    monthLabel: "text-[#163B2D] dark:text-[#F3F5F2]",
    weekdayBar:
      "bg-[#EDF5F0] border-[#D4E4DA] text-[#2F5746] dark:bg-[#23312C]/85 dark:border-[#354A41] dark:text-[#B4CCC1]",
    sundayHeader: "text-[#B8293D] dark:text-[#F07282] font-semibold",
    saturdayHeader: "text-[#2663AA] dark:text-[#7BB1EA] font-semibold",
    gridBorder:
      "bg-[#CFE0D5] dark:bg-[#32463E] border-[#CFE0D5] dark:border-[#32463E]",
    emptyCell: "bg-[#EDF4EF] dark:bg-[#18221E]",
    cellSurface:
      "bg-white dark:bg-[#212D28] hover:bg-[#F3F9F5] dark:hover:bg-[#293832]",
    todayPill:
      "bg-[#B8293D] dark:bg-[#C93349] ring-1 ring-[#E5BC72]/70 text-white",
    sundayNumber: "text-[#C22B40] dark:text-[#F07282]",
    saturdayNumber: "text-[#2F6DB5] dark:text-[#7BB1EA]",
    weekdayNumber: "text-[#3B5247] dark:text-[#C8DCD3]",
    cellFocusRing: "focus-visible:ring-[#B8293D]",
    countBadge:
      "text-[#1E563F] dark:text-[#88CBA8] hover:text-[#143D2C] dark:hover:text-[#B2E3CA] hover:bg-[#EAF4EE] dark:hover:bg-[#2A3F36]",
    moreLink:
      "text-[#4C6A5D] hover:text-[#1E4D3B] dark:text-[#A4BFB3] dark:hover:text-[#DCECE4]",
  },
  redSheep: {
    surface: "bg-transparent",
    navButton:
      "border-[#E5C5BC] bg-[#FAF0EC] hover:bg-[#F3DFD7] text-[#7A2424] dark:bg-[#2F2A2D] dark:border-[#474044] dark:text-[#EAE3E0] dark:hover:bg-[#3B3539]",
    monthLabel: "text-[#4A1C1C] dark:text-[#F8F4F1]",
    weekdayBar:
      "bg-[#FAF0EC] border-[#EBD4CC] text-[#7D4441] dark:bg-[#2D282B]/85 dark:border-[#40393D] dark:text-[#C5BCBA]",
    sundayHeader: "text-[#C43232] dark:text-[#F87171] font-semibold",
    saturdayHeader: "text-[#2E67A6] dark:text-[#7BB1EA] font-semibold",
    gridBorder:
      "bg-[#EBD5CE] dark:bg-[#3C363A] border-[#EBD5CE] dark:border-[#3C363A]",
    emptyCell: "bg-[#FAF1ED] dark:bg-[#201D20]",
    cellSurface:
      "bg-white dark:bg-[#2A2629] hover:bg-[#FFF7F4] dark:hover:bg-[#342F33]",
    todayPill:
      "bg-[#C43232] dark:bg-[#D64545] ring-1 ring-[#F0C273]/75 text-white",
    sundayNumber: "text-[#C43232] dark:text-[#F87171]",
    saturdayNumber: "text-[#2E67A6] dark:text-[#7BB1EA]",
    weekdayNumber: "text-[#5C3A38] dark:text-[#D4CCC9]",
    cellFocusRing: "focus-visible:ring-[#C43232]",
    countBadge:
      "text-[#B53131] dark:text-[#F29C92] hover:text-[#8E1F1F] dark:hover:text-[#F8C2BB] hover:bg-[#FDEEEB] dark:hover:bg-[#3A2E31]",
    moreLink:
      "text-[#855553] hover:text-[#5B2222] dark:text-[#B9AFAF] dark:hover:text-[#EAE3E0]",
  },
};

const WEEK_DAYS = ["일", "월", "화", "수", "목", "금", "토"];

export const ScheduleCalendar = memo(function ScheduleCalendar({
  schedules,
  year,
  month,
  calendarTheme = "default",
  onScheduleClick,
  onDateClick,
  onMonthChange,
  onDateCountClick,
}: ScheduleCalendarProps) {
  const monthIndex = month - 1;
  const today = useSeoulToday();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const monthPrefix = `${year}-${String(month).padStart(2, "0")}`;
  const todayKey = today
    ? `${today.year}-${String(today.month + 1).padStart(2, "0")}-${String(today.day).padStart(2, "0")}`
    : null;
  const activeDate = selectedDate?.startsWith(monthPrefix + "-")
    ? selectedDate
    : todayKey?.startsWith(monthPrefix + "-")
      ? todayKey
      : `${monthPrefix}-01`;

  const weeks = useMemo(
    () => buildCalendarWeeks(year, monthIndex),
    [monthIndex, year],
  );

  const { allSchedulesByDate, listSchedulesByDate, multiDaySchedules } =
    useMemo(() => groupSchedulesByDate(schedules), [schedules]);

  const weekLayouts = useMemo(
    () => buildWeekLayouts(weeks, multiDaySchedules),
    [multiDaySchedules, weeks],
  );

  const gridTemplateRows = weeks
    .map(
      (week, index) =>
        `minmax(${getWeekMinHeight(week, weekLayouts[index], allSchedulesByDate, listSchedulesByDate)}px, 1fr)`,
    )
    .join(" ");

  const changeMonth = (offset: number) => {
    const nextDate = new Date(year, monthIndex + offset, 1);
    onMonthChange(nextDate.getFullYear(), nextDate.getMonth() + 1);
  };

  const handleToday = () => {
    setSelectedDate(null);
    const [seoulYear, seoulMonth] = getSeoulDateKey().split("-").map(Number);
    onMonthChange(seoulYear, seoulMonth);
  };

  const monthLabel = `${year}년 ${month}월`;
  const styles = CALENDAR_THEME_STYLES[calendarTheme];

  return (
    <div
      className={`flex-1 min-h-0 flex flex-col gap-1.5 w-full h-full ${styles.surface}`}
    >
      <div className="flex items-center justify-between mb-1 gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-12 sm:min-w-20">
          <button
            type="button"
            onClick={handleToday}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${styles.navButton}`}
          >
            오늘
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="이전 달"
            onClick={() => changeMonth(-1)}
            className={`text-xs w-7 h-7 inline-flex items-center justify-center rounded-full border transition-colors ${styles.navButton}`}
          >
            ◀
          </button>
          <div
            className={`text-sm md:text-base font-semibold transition-colors ${styles.monthLabel}`}
          >
            {monthLabel}
          </div>
          <button
            type="button"
            aria-label="다음 달"
            onClick={() => changeMonth(1)}
            className={`text-xs w-7 h-7 inline-flex items-center justify-center rounded-full border transition-colors ${styles.navButton}`}
          >
            ▶
          </button>
        </div>
        <div className="min-w-12 sm:min-w-20 flex justify-end">
          {calendarTheme === "redSheep" && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF0EC] border border-[#E7C9C0] text-[11px] font-medium text-[#8B2A2A] dark:bg-[#312B2E] dark:border-[#494044] dark:text-[#F4CB7D]">
              <RedSheepMiniIcon className="w-3.5 h-3.5 shrink-0" />
              <span>정미년</span>
            </span>
          )}
        </div>
      </div>

      <div
        className={`grid grid-cols-7 text-center text-[11px] rounded-md border font-medium shrink-0 ${styles.weekdayBar}`}
      >
        {WEEK_DAYS.map((day, index) => {
          const isSunday = index === 0;
          const isSaturday = index === 6;

          return (
            <div
              key={day}
              className={`py-1 ${
                isSunday
                  ? styles.sundayHeader
                  : isSaturday
                    ? styles.saturdayHeader
                    : ""
              }`}
            >
              {day}
            </div>
          );
        })}
      </div>

      <div
        className={`hidden sm:grid flex-1 min-h-0 gap-[2px] text-[11px] border rounded-md overflow-x-hidden overflow-y-auto ${styles.gridBorder}`}
        style={{ gridTemplateRows }}
      >
        {weeks.map((week, weekIndex) => {
          const layout = weekLayouts[weekIndex];

          return (
            <div
              key={`week-${weekIndex}`}
              className="relative min-h-0 grid grid-cols-7 gap-[2px]"
            >
              {week.map((cell, dayIndex) => {
                if (!cell.date || !cell.key) {
                  return (
                    <div
                      key={`${weekIndex}-${dayIndex}`}
                      className={`min-h-0 ${styles.emptyCell}`}
                    />
                  );
                }

                const dateKey = cell.key;
                const allDaySchedules = allSchedulesByDate.get(dateKey) ?? [];
                const listSchedules = listSchedulesByDate.get(dateKey) ?? [];
                const reservedRows = layout.reservedRows[dayIndex];
                const maxSingleCount = Math.max(
                  0,
                  MAX_VISIBLE_SCHEDULE_ROWS - reservedRows,
                );
                const visibleListSchedules = listSchedules.slice(
                  0,
                  maxSingleCount,
                );
                const visibleCount =
                  layout.visibleMultiDayCounts[dayIndex] +
                  visibleListSchedules.length;
                const hiddenCount = Math.max(
                  0,
                  allDaySchedules.length - visibleCount,
                );
                const hasContentBelowMultiDay =
                  visibleListSchedules.length > 0 || hiddenCount > 0;
                const reservedHeight =
                  reservedRows > 0
                    ? reservedRows * SCHEDULE_BAR_HEIGHT +
                      (reservedRows - 1) * SCHEDULE_BAR_GAP +
                      (hasContentBelowMultiDay ? SCHEDULE_BAR_GAP : 0)
                    : 0;
                const isToday =
                  today !== null &&
                  cell.date.getFullYear() === today.year &&
                  cell.date.getMonth() === today.month &&
                  cell.date.getDate() === today.day;
                const isChristmasDay =
                  calendarTheme === "christmas" && cell.date.getDate() === 25;
                const isRedSheepNewYear =
                  calendarTheme === "redSheep" && cell.date.getDate() === 1;

                const cellSurfaceClass = isChristmasDay
                  ? "bg-gradient-to-br from-[#FFF1D6] via-[#FFE9E9] to-[#E9F5ED] hover:from-[#FEE9C3] hover:via-[#FDDDDD] hover:to-[#DFF0E5] dark:from-[#383022] dark:via-[#36262A] dark:to-[#22382E] dark:hover:from-[#423828] dark:hover:via-[#402D32] dark:hover:to-[#294337] ring-1 ring-inset ring-[#D6A64E]/90 dark:ring-[#E5BC72]/55"
                  : isRedSheepNewYear
                    ? "bg-gradient-to-br from-[#FFF3D9] via-[#FFECE5] to-[#FDE4E1] hover:from-[#FEEBC4] hover:via-[#FFE2D8] hover:to-[#FBD8D4] dark:from-[#3C3027] dark:via-[#3A282B] dark:to-[#32262A] dark:hover:from-[#46382D] dark:hover:via-[#442F33] dark:hover:to-[#3B2D32] ring-1 ring-inset ring-[#DFAB4F]/90 dark:ring-[#F0C273]/55"
                    : styles.cellSurface;

                const dayNumberClass = isToday
                  ? `inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 ml-0.5 mt-0.5 pt-px tabular-nums rounded-full text-[10px] sm:text-xs font-semibold text-center ${styles.todayPill}`
                  : isChristmasDay
                    ? "inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 ml-0.5 mt-0.5 pt-px tabular-nums rounded-full bg-[#B8293D]/15 dark:bg-[#DF4359]/22 text-[10px] sm:text-xs font-bold text-[#A51D31] dark:text-[#FF8596] text-center"
                    : isRedSheepNewYear
                      ? "inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 ml-0.5 mt-0.5 pt-px tabular-nums rounded-full bg-[#C43232]/15 dark:bg-[#E04B4B]/24 text-[10px] sm:text-xs font-bold text-[#A92323] dark:text-[#FF8C8C] text-center"
                      : `inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 ml-0.5 mt-0.5 pt-px tabular-nums text-[10px] sm:text-xs font-semibold ${
                          cell.date.getDay() === 0
                            ? styles.sundayNumber
                            : cell.date.getDay() === 6
                              ? styles.saturdayNumber
                              : styles.weekdayNumber
                        }`;

                return (
                  <div
                    key={`${weekIndex}-${dayIndex}`}
                    className={`relative min-h-0 flex flex-col p-1 pb-0.5 transition-colors overflow-hidden ${cellSurfaceClass}`}
                  >
                    <button
                      type="button"
                      aria-label={`${dateKey} 일정 추가`}
                      className={`absolute inset-0 focus-visible:ring-2 focus-visible:ring-inset ${styles.cellFocusRing}`}
                      onClick={() => onDateClick?.(dateKey)}
                    />
                    {isChristmasDay && (
                      <HolidaySparkleIcon className="pointer-events-none absolute right-1.5 bottom-1 w-4 h-4 text-[#C99A45]/40 dark:text-[#ECC376]/20" />
                    )}
                    {isRedSheepNewYear && (
                      <NewYearSparkleIcon className="pointer-events-none absolute right-1.5 bottom-1 w-4 h-4 text-[#D69A38]/45 dark:text-[#F2C775]/22" />
                    )}
                    <div className="relative pointer-events-none flex items-center justify-between mb-1 shrink-0">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className={dayNumberClass}>
                          {cell.date.getDate()}
                        </span>
                        {isChristmasDay && (
                          <>
                            <ChristmasTreeIcon className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span className="hidden lg:inline-flex items-center px-1 py-px mt-0.5 rounded bg-[#C99A45]/15 dark:bg-[#ECC376]/15 text-[9px] font-semibold tracking-tight text-[#9A6F22] dark:text-[#ECC376] leading-none">
                              X-MAS
                            </span>
                          </>
                        )}
                        {isRedSheepNewYear && (
                          <>
                            <RedSheepMiniIcon className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span className="hidden lg:inline-flex items-center px-1 py-px mt-0.5 rounded bg-[#D69A38]/15 dark:bg-[#F2C775]/15 text-[9px] font-semibold tracking-tight text-[#9B6919] dark:text-[#F2C775] leading-none">
                              새해
                            </span>
                          </>
                        )}
                      </div>
                      {allDaySchedules.length > 0 && (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            if (onDateCountClick) onDateCountClick(dateKey);
                          }}
                          aria-label={`${dateKey} 일정 ${allDaySchedules.length}개 보기`}
                          className={`pointer-events-auto text-[9px] sm:text-[11px] font-medium px-1 rounded transition-colors shrink-0 ${styles.countBadge}`}
                        >
                          {allDaySchedules.length}개
                        </button>
                      )}
                    </div>

                    {reservedHeight > 0 && (
                      <div
                        className="shrink-0"
                        style={{
                          height: `${reservedHeight}px`,
                        }}
                      />
                    )}

                    <div className="relative pointer-events-none hidden sm:block flex-1 min-h-0 space-y-[3px] overflow-hidden">
                      {visibleListSchedules.map((schedule) => (
                        <button
                          type="button"
                          key={schedule.id}
                          className={`pointer-events-auto w-full h-5 text-left rounded px-1 flex items-center justify-between gap-1 cursor-pointer ${getCalendarCategoryClasses(
                            schedule.category,
                          )}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            onScheduleClick(schedule);
                          }}
                        >
                          <div className="flex-1 min-w-0">
                            <div className="truncate leading-none">
                              <span className="text-[11px] font-semibold leading-none">
                                {getCategoryPrefix(schedule.category, {
                                  calendarOnly: true,
                                })}
                                {schedule.title}
                              </span>
                            </div>
                          </div>
                        </button>
                      ))}
                      {hiddenCount > 0 && (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onDateCountClick?.(dateKey);
                          }}
                          className={`pointer-events-auto block text-left text-[10px] leading-none pt-0.5 font-medium cursor-pointer ${styles.moreLink}`}
                        >
                          + {hiddenCount}개 더
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {layout.segments.length > 0 && (
                <div
                  className="absolute inset-x-0 top-[26px] sm:top-[30px] grid grid-cols-7 gap-x-[2px] gap-y-[3px] pointer-events-none"
                  style={{ gridAutoRows: `${SCHEDULE_BAR_HEIGHT}px` }}
                >
                  {layout.segments.map((segment) => (
                    <button
                      key={`segment-${weekIndex}-${segment.schedule.id}`}
                      type="button"
                      onClick={() => onScheduleClick(segment.schedule)}
                      className={`pointer-events-auto h-5 px-1 flex items-center text-left text-[10px] sm:text-[11px] font-semibold leading-none truncate ${
                        !segment.continuesBefore ? "ml-1" : ""
                      } ${!segment.continuesAfter ? "mr-1" : ""} ${getSpanBarClasses(
                        segment.schedule.category,
                        segment.continuesBefore,
                        segment.continuesAfter,
                      )}`}
                      style={{
                        gridColumn: `${segment.startCol + 1} / ${segment.endCol + 2}`,
                        gridRow: segment.row + 1,
                      }}
                    >
                      <span className="truncate">
                        {getCategoryPrefix(segment.schedule.category, {
                          calendarOnly: true,
                        })}
                        {segment.schedule.title}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <MobileScheduleView
        weeks={weeks}
        allSchedulesByDate={allSchedulesByDate}
        activeDate={activeDate}
        todayKey={todayKey}
        calendarTheme={calendarTheme}
        onSelectDate={setSelectedDate}
        onDateClick={onDateClick}
        onScheduleClick={onScheduleClick}
        onChangeMonth={changeMonth}
      />
    </div>
  );
});
