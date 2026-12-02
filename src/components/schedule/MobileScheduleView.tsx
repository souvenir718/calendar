"use client";

import { useState } from "react";
import type { Schedule } from "@/types/schedule";
import { getCategoryMeta } from "@/constants/categories";
import type { CalendarTheme } from "@/constants/calendarTheme";
import {
  getCalendarCategoryClasses,
  type CalendarCell,
} from "./calendarLayout";
import {
  ChristmasTreeIcon,
  HolidaySparkleIcon,
} from "@/components/christmas/ChristmasAtmosphere";
import {
  NewYearSparkleIcon,
  RedSheepMiniIcon,
} from "@/components/red-sheep/RedSheepAtmosphere";

type MobileScheduleViewProps = {
  weeks: CalendarCell[][];
  allSchedulesByDate: Map<string, Schedule[]>;
  activeDate: string;
  todayKey: string | null;
  calendarTheme?: CalendarTheme;
  onSelectDate: (date: string) => void;
  onDateClick?: (date: string) => void;
  onScheduleClick: (schedule: Schedule) => void;
  onChangeMonth: (offset: number) => void;
};

type MobileThemeStyles = {
  selectedCell: string;
  hoverCell: string;
  sundayText: string;
  saturdayText: string;
  weekdayText: string;
  focusOutline: string;
  selectedCountText: string;
  countText: string;
  sectionBorder: string;
  headingText: string;
  mutedText: string;
  addButton: string;
};

const MOBILE_THEME_STYLES: Record<CalendarTheme, MobileThemeStyles> = {
  default: {
    selectedCell: "bg-indigo-600 border-indigo-600 text-white",
    hoverCell: "hover:bg-gray-100 dark:hover:bg-slate-700 ",
    sundayText: "text-red-500 dark:text-red-400",
    saturdayText: "text-blue-600 dark:text-blue-400",
    weekdayText: "text-slate-800 dark:text-slate-100",
    focusOutline: "focus-visible:outline-2 focus-visible:outline-indigo-500",
    selectedCountText: "text-indigo-100",
    countText: "text-slate-500 dark:text-slate-400",
    sectionBorder: "border-slate-200 dark:border-slate-700",
    headingText: "text-slate-900 dark:text-slate-100",
    mutedText: "text-slate-500 dark:text-slate-400",
    addButton:
      "text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-slate-700",
  },
  christmas: {
    selectedCell:
      "bg-[#B8293D] border-[#B8293D] dark:bg-[#C93349] dark:border-[#C93349] text-white shadow-sm ring-1 ring-[#E5BC72]/45",
    hoverCell: "hover:bg-[#EEF5F0] dark:hover:bg-[#293832] ",
    sundayText: "text-[#C22B40] dark:text-[#F07282]",
    saturdayText: "text-[#2F6DB5] dark:text-[#7BB1EA]",
    weekdayText: "text-[#1A352A] dark:text-[#EBF3EE]",
    focusOutline: "focus-visible:outline-2 focus-visible:outline-[#B8293D]",
    selectedCountText: "text-rose-100",
    countText: "text-[#4C6A5D] dark:text-[#A4BFB3]",
    sectionBorder: "border-[#DDE8E0] dark:border-[#32463E]",
    headingText: "text-[#163B2D] dark:text-[#F3F5F2]",
    mutedText: "text-[#4E6B5E] dark:text-[#A4BFB3]",
    addButton:
      "text-[#B8293D] dark:text-[#F28191] hover:bg-[#FDEFF1] dark:hover:bg-[#312A2E]",
  },
  redSheep: {
    selectedCell:
      "bg-[#C43232] border-[#C43232] dark:bg-[#D64545] dark:border-[#D64545] text-white shadow-sm ring-1 ring-[#F0C273]/50",
    hoverCell: "hover:bg-[#FAF0EC] dark:hover:bg-[#342F33] ",
    sundayText: "text-[#C43232] dark:text-[#F87171]",
    saturdayText: "text-[#2E67A6] dark:text-[#7BB1EA]",
    weekdayText: "text-[#4A1C1C] dark:text-[#F2ECE9]",
    focusOutline: "focus-visible:outline-2 focus-visible:outline-[#C43232]",
    selectedCountText: "text-rose-100",
    countText: "text-[#855553] dark:text-[#B9AFAF]",
    sectionBorder: "border-[#EBD4CC] dark:border-[#3E383C]",
    headingText: "text-[#4A1C1C] dark:text-[#F8F4F1]",
    mutedText: "text-[#855553] dark:text-[#B9AFAF]",
    addButton:
      "text-[#C43232] dark:text-[#F58A8A] hover:bg-[#FDEEEB] dark:hover:bg-[#352C2F]",
  },
};

const MIN_SWIPE_DISTANCE = 50;

export function MobileScheduleView({
  weeks,
  allSchedulesByDate,
  activeDate,
  todayKey,
  calendarTheme = "default",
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

  const styles = MOBILE_THEME_STYLES[calendarTheme];
  const activeDaySchedules = allSchedulesByDate.get(activeDate) ?? [];
  const isActiveChristmasDay =
    calendarTheme === "christmas" && activeDate.endsWith("-12-25");
  const isActiveRedSheepNewYear =
    calendarTheme === "redSheep" && activeDate === "2027-01-01";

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
            const isChristmasDay =
              calendarTheme === "christmas" && cell.date.getDate() === 25;
            const isRedSheepNewYear =
              calendarTheme === "redSheep" && cell.date.getDate() === 1;
            const isSpecialDay = isChristmasDay || isRedSheepNewYear;

            const buttonClass = selected
              ? styles.selectedCell
              : isChristmasDay
                ? "bg-gradient-to-b from-[#FFF1D6] to-[#FFE8E9] border-[#D6A64E]/85 dark:from-[#3A3124] dark:to-[#39272B] dark:border-[#E5BC72]/55 text-[#A51D31] dark:text-[#FF8C9B]"
                : isRedSheepNewYear
                  ? "bg-gradient-to-b from-[#FFF3D9] to-[#FDE6E2] border-[#DFAB4F]/85 dark:from-[#3C3027] dark:to-[#3A282B] dark:border-[#F0C273]/55 text-[#A92323] dark:text-[#FF9494]"
                  : `border-transparent ${styles.hoverCell}` +
                    (cell.date.getDay() === 0
                      ? styles.sundayText
                      : cell.date.getDay() === 6
                        ? styles.saturdayText
                        : styles.weekdayText);

            return (
              <button
                key={key}
                type="button"
                aria-pressed={selected}
                aria-current={key === todayKey ? "date" : undefined}
                aria-label={`${key}, 일정 ${count}개`}
                onClick={() => onSelectDate(key)}
                className={`relative min-h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 border text-sm transition-colors ${styles.focusOutline} ${buttonClass}`}
              >
                {isChristmasDay &&
                  (selected ? (
                    <HolidaySparkleIcon className="w-2.5 h-2.5 absolute top-1 right-1 text-[#F8DCA0] pointer-events-none" />
                  ) : (
                    <ChristmasTreeIcon className="w-2.5 h-2.5 absolute top-1 right-1 pointer-events-none" />
                  ))}
                {isRedSheepNewYear &&
                  (selected ? (
                    <NewYearSparkleIcon className="w-2.5 h-2.5 absolute top-1 right-1 text-[#F8DCA0] pointer-events-none" />
                  ) : (
                    <RedSheepMiniIcon className="w-3 h-3 absolute top-0.5 right-0.5 pointer-events-none" />
                  ))}
                <span
                  className={
                    key === todayKey
                      ? "font-bold underline underline-offset-4"
                      : isSpecialDay
                        ? "font-bold"
                        : "font-medium"
                  }
                >
                  {cell.date.getDate()}
                </span>
                <span
                  className={`text-[11px] leading-tight ${
                    selected ? styles.selectedCountText : styles.countText
                  }`}
                >
                  {count ? `${count}개` : "\u00A0"}
                </span>
              </button>
            );
          })}
      </div>

      <section
        className={`mt-3 border-t pt-3 flex-1 min-h-0 flex flex-col ${styles.sectionBorder}`}
        aria-label="선택한 날짜의 일정"
      >
        <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
          <h2
            className={`flex items-center gap-1.5 text-base font-semibold ${styles.headingText}`}
            aria-live="polite"
          >
            {isActiveChristmasDay && (
              <ChristmasTreeIcon className="w-4 h-4 shrink-0" />
            )}
            {isActiveRedSheepNewYear && (
              <RedSheepMiniIcon className="w-4 h-4 shrink-0" />
            )}
            <span>
              {Number(activeDate.slice(5, 7))}월 {Number(activeDate.slice(8))}일
            </span>
            {isActiveChristmasDay && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#C99A45]/15 dark:bg-[#ECC376]/15 text-[10px] font-semibold text-[#9A6F22] dark:text-[#ECC376]">
                X-MAS
              </span>
            )}
            {isActiveRedSheepNewYear && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#D69A38]/15 dark:bg-[#F2C775]/15 text-[10px] font-semibold text-[#9B6919] dark:text-[#F2C775]">
                정미년 새해
              </span>
            )}
            <span className={`text-sm font-normal ${styles.mutedText}`}>
              · {activeDaySchedules.length}개
            </span>
          </h2>
          <button
            type="button"
            onClick={() => onDateClick?.(activeDate)}
            className={`min-h-9 px-3 text-sm font-medium rounded-lg transition-colors ${styles.addButton}`}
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
              className={`w-full text-left rounded-xl px-4 py-3 ${styles.focusOutline} ${getCalendarCategoryClasses(schedule.category)}`}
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
            <p className={`py-6 text-sm text-center ${styles.mutedText}`}>
              등록된 일정이 없습니다. 새 일정을 추가해보세요.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
