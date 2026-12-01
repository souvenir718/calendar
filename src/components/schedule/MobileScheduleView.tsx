"use client";

import { useState } from "react";
import type { Schedule } from "@/types/schedule";
import { getCategoryMeta } from "@/constants/categories";
import {
  getCalendarCategoryClasses,
  type CalendarCell,
} from "./calendarLayout";
import {
  ChristmasTreeIcon,
  HolidaySparkleIcon,
} from "@/components/christmas/ChristmasAtmosphere";

type MobileScheduleViewProps = {
  weeks: CalendarCell[][];
  allSchedulesByDate: Map<string, Schedule[]>;
  activeDate: string;
  todayKey: string | null;
  isChristmas?: boolean;
  onSelectDate: (date: string) => void;
  onDateClick?: (date: string) => void;
  onScheduleClick: (schedule: Schedule) => void;
  onChangeMonth: (offset: number) => void;
};

const MIN_SWIPE_DISTANCE = 50;

export function MobileScheduleView({
  weeks,
  allSchedulesByDate,
  activeDate,
  todayKey,
  isChristmas = false,
  onSelectDate,
  onDateClick,
  onScheduleClick,
  onChangeMonth,
}: MobileScheduleViewProps) {
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [touchEnd, setTouchEnd] = useState<{ x: number; y: number } | null>(
    null,
  );

  const onTouchStart = (event: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart({
      x: event.targetTouches[0].clientX,
      y: event.targetTouches[0].clientY,
    });
  };

  const onTouchMove = (event: React.TouchEvent) => {
    setTouchEnd({
      x: event.targetTouches[0].clientX,
      y: event.targetTouches[0].clientY,
    });
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    if (window.innerWidth >= 640) return;

    const distanceX = touchStart.x - touchEnd.x;
    const distanceY = touchStart.y - touchEnd.y;

    if (
      Math.abs(distanceX) > MIN_SWIPE_DISTANCE &&
      Math.abs(distanceX) > Math.abs(distanceY) * 1.5
    ) {
      onChangeMonth(distanceX > 0 ? 1 : -1);
    }
  };

  const activeDaySchedules = allSchedulesByDate.get(activeDate) ?? [];
  const isActiveChristmasDay = isChristmas && activeDate.endsWith("-12-25");

  return (
    <div className="sm:hidden flex-1 min-h-0 flex flex-col">
      <div
        className="grid grid-cols-7 gap-1 shrink-0"
        aria-label="날짜 선택"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {weeks
          .filter((week) => week.some((cell) => cell.date))
          .flat()
          .map((cell, index) => {
            if (!cell.key || !cell.date)
              return <div key={`empty-${index}`} />;
            const key = cell.key;
            const count = allSchedulesByDate.get(key)?.length ?? 0;
            const selected = key === activeDate;
            const isChristmasDay = isChristmas && cell.date.getDate() === 25;

            const buttonClass = selected
              ? isChristmas
                ? "bg-[#B8293D] border-[#B8293D] dark:bg-[#C93349] dark:border-[#C93349] text-white shadow-sm ring-1 ring-[#E5BC72]/45"
                : "bg-indigo-600 border-indigo-600 text-white"
              : isChristmasDay
                ? "bg-gradient-to-b from-[#FFF1D6] to-[#FFE8E9] border-[#D6A64E]/85 dark:from-[#262017] dark:to-[#27181B] dark:border-[#D9AE62]/45 text-[#A51D31] dark:text-[#FF8596]"
                : `border-transparent ${
                    isChristmas
                      ? "hover:bg-[#EEF5F0] dark:hover:bg-[#1B3328] "
                      : "hover:bg-gray-100 dark:hover:bg-slate-700 "
                  }` +
                  (cell.date.getDay() === 0
                    ? isChristmas
                      ? "text-[#C22B40] dark:text-[#EE6B7D]"
                      : "text-red-500 dark:text-red-400"
                    : cell.date.getDay() === 6
                      ? isChristmas
                        ? "text-[#2F6DB5] dark:text-[#7BB1EA]"
                        : "text-blue-600 dark:text-blue-400"
                      : isChristmas
                        ? "text-[#1A352A] dark:text-[#E5EFE9]"
                        : "text-slate-800 dark:text-slate-100");

            return (
              <button
                key={key}
                type="button"
                aria-pressed={selected}
                aria-current={key === todayKey ? "date" : undefined}
                aria-label={`${key}, 일정 ${count}개`}
                onClick={() => onSelectDate(key)}
                className={`relative min-h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 border text-sm transition-colors ${
                  isChristmas
                    ? "focus-visible:outline-2 focus-visible:outline-[#B8293D]"
                    : "focus-visible:outline-2 focus-visible:outline-indigo-500"
                } ${buttonClass}`}
              >
                {isChristmasDay &&
                  (selected ? (
                    <HolidaySparkleIcon className="w-2.5 h-2.5 absolute top-1 right-1 text-[#F8DCA0] pointer-events-none" />
                  ) : (
                    <ChristmasTreeIcon className="w-2.5 h-2.5 absolute top-1 right-1 pointer-events-none" />
                  ))}
                <span
                  className={
                    key === todayKey
                      ? "font-bold underline underline-offset-4"
                      : isChristmasDay
                        ? "font-bold"
                        : "font-medium"
                  }
                >
                  {cell.date.getDate()}
                </span>
                <span
                  className={`text-[11px] leading-tight ${
                    selected
                      ? isChristmas
                        ? "text-rose-100"
                        : "text-indigo-100"
                      : isChristmas
                        ? "text-[#4C6A5D] dark:text-[#8FB09F]"
                        : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {count ? `${count}개` : "\u00A0"}
                </span>
              </button>
            );
          })}
      </div>

      <section
        className={`mt-3 border-t pt-3 flex-1 min-h-0 flex flex-col ${
          isChristmas
            ? "border-[#DDE8E0] dark:border-[#223B30]"
            : "border-slate-200 dark:border-slate-700"
        }`}
        aria-label="선택한 날짜의 일정"
      >
        <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
          <h2
            className={`flex items-center gap-1.5 text-base font-semibold ${
              isChristmas
                ? "text-[#163B2D] dark:text-[#F4EFE6]"
                : "text-slate-900 dark:text-slate-100"
            }`}
            aria-live="polite"
          >
            {isActiveChristmasDay && (
              <ChristmasTreeIcon className="w-4 h-4 shrink-0" />
            )}
            <span>
              {Number(activeDate.slice(5, 7))}월 {Number(activeDate.slice(8))}일
            </span>
            {isActiveChristmasDay && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#C99A45]/15 dark:bg-[#ECC376]/15 text-[10px] font-semibold text-[#9A6F22] dark:text-[#ECC376]">
                X-MAS
              </span>
            )}
            <span
              className={`text-sm font-normal ${
                isChristmas
                  ? "text-[#4E6B5E] dark:text-[#98B7A6]"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              · {activeDaySchedules.length}개
            </span>
          </h2>
          <button
            type="button"
            onClick={() => onDateClick?.(activeDate)}
            className={`min-h-9 px-3 text-sm font-medium rounded-lg transition-colors ${
              isChristmas
                ? "text-[#B8293D] dark:text-[#F07A8B] hover:bg-[#FDEFF1] dark:hover:bg-[#271B1E]"
                : "text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-slate-700"
            }`}
          >
            + 일정 추가
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-2 pb-1">
          {activeDaySchedules.map((schedule) => (
            <button
              key={schedule.id}
              type="button"
              onClick={() => onScheduleClick(schedule)}
              className={`w-full text-left rounded-xl px-4 py-3 ${
                isChristmas
                  ? "focus-visible:outline-2 focus-visible:outline-[#B8293D]"
                  : "focus-visible:outline-2 focus-visible:outline-indigo-500"
              } ${getCalendarCategoryClasses(schedule.category)}`}
            >
              <span className="block text-xs mb-1">
                {getCategoryMeta(schedule.category).label} ·{" "}
                {schedule.time || "종일"}
                {schedule.endDate && schedule.endDate !== schedule.date && (
                  <span className="whitespace-nowrap">
                    {" "}
                    (
                    {schedule.date.slice(0, 4) !== schedule.endDate.slice(0, 4)
                      ? `${schedule.date} ~ ${schedule.endDate}`
                      : `${Number(schedule.date.slice(5, 7))}/${Number(schedule.date.slice(8))} ~ ${Number(schedule.endDate.slice(5, 7))}/${Number(schedule.endDate.slice(8))}`}
                    )
                  </span>
                )}
              </span>
              <span className="block text-base font-semibold break-words">
                {schedule.title}
              </span>
            </button>
          ))}
          {activeDaySchedules.length === 0 && (
            <p
              className={`py-6 text-sm text-center ${
                isChristmas
                  ? "text-[#4E6B5E] dark:text-[#98B7A6]"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              등록된 일정이 없습니다. 새 일정을 추가해보세요.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
