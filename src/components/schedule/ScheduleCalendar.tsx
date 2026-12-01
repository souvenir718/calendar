"use client";

import { memo, useMemo, useState } from "react";
import type { Schedule } from "@/types/schedule";
import { getCategoryPrefix } from "@/constants/categories";
import { getSeoulDateKey } from "@/lib/date";
import { useSeoulToday } from "@/hooks/useSeoulToday";
import {
  buildCalendarWeeks,
  buildWeekLayouts,
  getCalendarCategoryClasses,
  getSpanBarClasses,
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

export type ScheduleCalendarProps = {
  schedules: Schedule[];
  year: number;
  month: number;
  isChristmas?: boolean;
  onScheduleClick: (schedule: Schedule) => void;
  onDateClick?: (date: string) => void;
  onMonthChange: (year: number, month: number) => void;
  onDateCountClick?: (date: string) => void;
};

const WEEK_DAYS = ["일", "월", "화", "수", "목", "금", "토"];

export const ScheduleCalendar = memo(function ScheduleCalendar({
  schedules,
  year,
  month,
  isChristmas = false,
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
  const navButtonClass = isChristmas
    ? "border-[#BDD5C6] bg-[#EDF5F0] hover:bg-[#DFEDE4] text-[#174632] dark:bg-[#193026] dark:border-[#2C4C3D] dark:text-[#CBE3D4] dark:hover:bg-[#223F32]"
    : "border-gray-300 bg-white hover:bg-gray-100 text-gray-700 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-600";

  return (
    <div
      className={`flex-1 min-h-0 flex flex-col gap-1.5 w-full h-full ${
        isChristmas ? "bg-transparent" : "bg-white dark:bg-slate-800"
      }`}
    >
      <div className="flex items-center justify-between mb-1 gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToday}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${navButtonClass}`}
          >
            오늘
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="이전 달"
            onClick={() => changeMonth(-1)}
            className={`text-xs w-7 h-7 inline-flex items-center justify-center rounded-full border transition-colors ${navButtonClass}`}
          >
            ◀
          </button>
          <div
            className={`text-sm md:text-base font-semibold transition-colors ${
              isChristmas
                ? "text-[#163B2D] dark:text-[#F4EFE6]"
                : "text-slate-800 dark:text-slate-100"
            }`}
          >
            {monthLabel}
          </div>
          <button
            type="button"
            aria-label="다음 달"
            onClick={() => changeMonth(1)}
            className={`text-xs w-7 h-7 inline-flex items-center justify-center rounded-full border transition-colors ${navButtonClass}`}
          >
            ▶
          </button>
        </div>
        <div className="w-12 sm:w-16" />
      </div>

      <div
        className={`grid grid-cols-7 text-center text-[11px] rounded-md border font-medium shrink-0 ${
          isChristmas
            ? "bg-[#EDF5F0] border-[#D4E4DA] text-[#2F5746] dark:bg-[#162921]/70 dark:border-[#223B30] dark:text-[#8FB09F]"
            : "bg-gray-50 border-gray-200 text-gray-600 dark:bg-slate-900/50 dark:border-slate-700 dark:text-slate-400"
        }`}
      >
        {WEEK_DAYS.map((day, index) => {
          const isSunday = index === 0;
          const isSaturday = index === 6;

          return (
            <div
              key={day}
              className={`py-1 ${
                isSunday
                  ? isChristmas
                    ? "text-[#B8293D] dark:text-[#EE6B7D] font-semibold"
                    : "text-red-500 dark:text-red-400 font-semibold"
                  : isSaturday
                    ? isChristmas
                      ? "text-[#2663AA] dark:text-[#7BB1EA] font-semibold"
                      : "text-blue-500 dark:text-blue-400 font-semibold"
                    : ""
              }`}
            >
              {day}
            </div>
          );
        })}
      </div>

      <div
        className={`hidden sm:grid flex-1 min-h-0 grid-rows-6 gap-[2px] text-[11px] border rounded-md overflow-hidden ${
          isChristmas
            ? "bg-[#CFE0D5] dark:bg-[#20362C] border-[#CFE0D5] dark:border-[#20362C]"
            : "bg-gray-200 dark:bg-slate-700 border-gray-200 dark:border-slate-700"
        }`}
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
                      className={`min-h-0 ${
                        isChristmas
                          ? "bg-[#EDF4EF] dark:bg-[#0D1A15]"
                          : "bg-gray-50 dark:bg-slate-900/50"
                      }`}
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
                  isChristmas && cell.date.getDate() === 25;

                const cellSurfaceClass = isChristmasDay
                  ? "bg-gradient-to-br from-[#FFF1D6] via-[#FFE9E9] to-[#E9F5ED] hover:from-[#FEE9C3] hover:via-[#FDDDDD] hover:to-[#DFF0E5] dark:from-[#262017] dark:via-[#26181B] dark:to-[#152820] dark:hover:from-[#2E261B] dark:hover:via-[#2E1D21] dark:hover:to-[#1B3228] ring-1 ring-inset ring-[#D6A64E]/90 dark:ring-[#D9AE62]/45"
                  : isChristmas
                    ? "bg-white dark:bg-[#13241D] hover:bg-[#F3F9F5] dark:hover:bg-[#1A3127]"
                    : "bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700/50";

                const dayNumberClass = isToday
                  ? isChristmas
                    ? "inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 ml-0.5 mt-0.5 pt-px tabular-nums rounded-full bg-[#B8293D] dark:bg-[#C93349] ring-1 ring-[#E5BC72]/70 text-[10px] sm:text-xs font-semibold text-white text-center"
                    : "inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 ml-0.5 mt-0.5 pt-px tabular-nums rounded-full bg-indigo-600 text-[10px] sm:text-xs font-semibold text-white text-center"
                  : isChristmasDay
                    ? "inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 ml-0.5 mt-0.5 pt-px tabular-nums rounded-full bg-[#B8293D]/15 dark:bg-[#DF4359]/22 text-[10px] sm:text-xs font-bold text-[#A51D31] dark:text-[#FF8596] text-center"
                    : `inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 ml-0.5 mt-0.5 pt-px tabular-nums text-[10px] sm:text-xs font-semibold ${
                        cell.date.getDay() === 0
                          ? isChristmas
                            ? "text-[#C22B40] dark:text-[#EE6B7D]"
                            : "text-red-500 dark:text-red-400"
                          : cell.date.getDay() === 6
                            ? isChristmas
                              ? "text-[#2F6DB5] dark:text-[#7BB1EA]"
                              : "text-blue-500 dark:text-blue-400"
                            : isChristmas
                              ? "text-[#3B5247] dark:text-[#A9C2B5]"
                              : "text-gray-500 dark:text-gray-400"
                      }`;

                return (
                  <div
                    key={`${weekIndex}-${dayIndex}`}
                    className={`relative min-h-0 flex flex-col p-1 transition-colors overflow-hidden ${cellSurfaceClass}`}
                  >
                    <button
                      type="button"
                      aria-label={`${dateKey} 일정 추가`}
                      className={`absolute inset-0 focus-visible:ring-2 focus-visible:ring-inset ${
                        isChristmas
                          ? "focus-visible:ring-[#B8293D]"
                          : "focus-visible:ring-indigo-500"
                      }`}
                      onClick={() => onDateClick?.(dateKey)}
                    />
                    {isChristmasDay && (
                      <HolidaySparkleIcon className="pointer-events-none absolute right-1.5 bottom-1 w-4 h-4 text-[#C99A45]/40 dark:text-[#ECC376]/20" />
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
                      </div>
                      {allDaySchedules.length > 0 && (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            if (onDateCountClick) onDateCountClick(dateKey);
                          }}
                          aria-label={`${dateKey} 일정 ${allDaySchedules.length}개 보기`}
                          className={`pointer-events-auto text-[9px] sm:text-[11px] font-medium px-1 rounded transition-colors shrink-0 ${
                            isChristmas
                              ? "text-[#1E563F] dark:text-[#82C9A6] hover:text-[#143D2C] dark:hover:text-[#A9E0C4] hover:bg-[#EAF4EE] dark:hover:bg-[#1E3B2E]"
                              : "text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30"
                          }`}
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
                          className={`pointer-events-auto block text-left text-[10px] leading-none pt-0.5 font-medium cursor-pointer ${
                            isChristmas
                              ? "text-[#4C6A5D] hover:text-[#1E4D3B] dark:text-[#8FB09F] dark:hover:text-[#CBE3D4]"
                              : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                          }`}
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
        isChristmas={isChristmas}
        onSelectDate={setSelectedDate}
        onDateClick={onDateClick}
        onScheduleClick={onScheduleClick}
        onChangeMonth={changeMonth}
      />
    </div>
  );
});
