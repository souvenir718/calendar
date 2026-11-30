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

export type ScheduleCalendarProps = {
  schedules: Schedule[];
  year: number;
  month: number;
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

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 bg-white dark:bg-slate-800 w-full h-full">
      <div className="flex items-center justify-between mb-1 gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToday}
            className="text-xs px-3 py-1 rounded-full border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-600 transition-colors"
          >
            오늘
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="이전 달"
            onClick={() => changeMonth(-1)}
            className="text-xs w-7 h-7 inline-flex items-center justify-center rounded-full border border-gray-300 bg-white hover:bg-gray-100 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-600 transition-colors"
          >
            ◀
          </button>
          <div className="text-sm md:text-base font-semibold text-slate-800 dark:text-slate-100">
            {monthLabel}
          </div>
          <button
            type="button"
            aria-label="다음 달"
            onClick={() => changeMonth(1)}
            className="text-xs w-7 h-7 inline-flex items-center justify-center rounded-full border border-gray-300 bg-white hover:bg-gray-100 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-600 transition-colors"
          >
            ▶
          </button>
        </div>
        <div className="w-16" />
      </div>

      <div className="grid grid-cols-7 text-center text-[11px] text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-slate-700 pb-1 shrink-0">
        {WEEK_DAYS.map((day, index) => {
          const isSunday = index === 0;
          const isSaturday = index === 6;

          return (
            <div
              key={day}
              className={`py-1 ${
                isSunday
                  ? "text-red-400 dark:text-red-300"
                  : isSaturday
                    ? "text-blue-500 dark:text-blue-400"
                    : ""
              }`}
            >
              {day}
            </div>
          );
        })}
      </div>

      <div className="hidden sm:grid flex-1 min-h-0 grid-rows-6 gap-[2px] text-[11px] bg-gray-200 dark:bg-slate-700 border border-gray-200 dark:border-slate-700 rounded-md overflow-hidden">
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
                      className="min-h-0 bg-gray-50 dark:bg-slate-900/50"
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

                return (
                  <div
                    key={`${weekIndex}-${dayIndex}`}
                    className="relative min-h-0 bg-white dark:bg-slate-800 flex flex-col p-1 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-label={`${dateKey} 일정 추가`}
                      className="absolute inset-0 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
                      onClick={() => onDateClick?.(dateKey)}
                    />
                    <div className="relative pointer-events-none flex items-center justify-between mb-1 shrink-0">
                      <span
                        className={
                          isToday
                            ? "inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 ml-0.5 mt-0.5 pt-px tabular-nums rounded-full bg-indigo-600 text-[10px] sm:text-xs font-semibold text-white text-center"
                            : `inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 ml-0.5 mt-0.5 pt-px tabular-nums text-[10px] sm:text-xs font-semibold ${
                                cell.date.getDay() === 0
                                  ? "text-red-500 dark:text-red-400"
                                  : cell.date.getDay() === 6
                                    ? "text-blue-500 dark:text-blue-400"
                                    : "text-gray-500 dark:text-gray-400"
                              }`
                        }
                      >
                        {cell.date.getDate()}
                      </span>
                      {allDaySchedules.length > 0 && (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            if (onDateCountClick) onDateCountClick(dateKey);
                          }}
                          aria-label={`${dateKey} 일정 ${allDaySchedules.length}개 보기`}
                          className="pointer-events-auto text-[9px] sm:text-[11px] text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium px-1 rounded hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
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
                          className="pointer-events-auto block text-left text-[10px] leading-none pt-0.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 font-medium cursor-pointer"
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
        onSelectDate={setSelectedDate}
        onDateClick={onDateClick}
        onScheduleClick={onScheduleClick}
        onChangeMonth={changeMonth}
      />
    </div>
  );
});
