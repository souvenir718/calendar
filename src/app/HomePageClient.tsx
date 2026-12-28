"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  useSchedules,
  useCreateSchedule,
  useDeleteSchedule,
  useUpdateSchedule,
  usePrefetchAdjacentSchedules,
} from "@/hooks/useSchedules";
import { useCurrentSeoulYearMonth } from "@/hooks/useSeoulToday";
import type { Schedule } from "@/types/schedule";
import {
  getCalendarTheme,
  type CalendarTheme,
} from "@/constants/calendarTheme";
import { ScheduleCalendar } from "@/components/schedule/ScheduleCalendar";
import { ScheduleCalendarSkeleton } from "@/components/schedule/ScheduleCalendarSkeleton";
import { ScheduleModal } from "@/components/schedule/ScheduleModal";
import { ScheduleDetailModal } from "@/components/schedule/ScheduleDetailModal";
import { DayScheduleListModal } from "@/components/schedule/DayScheduleListModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  ChristmasSnowfall,
  HollyCherryIcon,
} from "@/components/christmas/ChristmasAtmosphere";
import { RedSheepEmblem } from "@/components/red-sheep/RedSheepAtmosphere";

type ViewDate = {
  year: number;
  month: number;
};

type HomePageClientProps = {
  initialViewDate: ViewDate;
  initialSchedules: Schedule[];
};

type HomeThemeStyles = {
  mainBg: string;
  heading: string;
  subtitle: string;
  refreshButton: string;
  addButton: string;
  card: string;
  topAccentBar: string;
};

const HOME_THEME_STYLES: Record<CalendarTheme, HomeThemeStyles> = {
  default: {
    mainBg: "bg-gray-50 dark:bg-slate-900",
    heading: "text-slate-900 dark:text-slate-100",
    subtitle: "text-slate-500 dark:text-slate-400",
    refreshButton:
      "bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-500 dark:text-gray-400",
    addButton: "bg-indigo-500 hover:bg-indigo-400",
    card: "bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700",
    topAccentBar:
      "bg-gradient-to-r from-sky-400 via-indigo-500 via-55% to-violet-400 opacity-85 dark:opacity-80",
  },
  christmas: {
    mainBg:
      "bg-[#E9F1EC] bg-[radial-gradient(ellipse_at_top_left,_rgba(30,86,63,0.14),_transparent_48%),radial-gradient(ellipse_at_top_right,_rgba(194,43,64,0.10),_transparent_45%),radial-gradient(ellipse_at_bottom,_rgba(201,154,69,0.14),_transparent_52%)] dark:bg-[#151E1B] dark:bg-[radial-gradient(ellipse_at_top,_rgba(229,188,114,0.10),_transparent_48%),radial-gradient(ellipse_at_bottom_left,_rgba(42,118,86,0.18),_transparent_54%),radial-gradient(ellipse_at_top_right,_rgba(38,108,78,0.10),_transparent_46%)]",
    heading: "text-[#163B2D] dark:text-[#F3F5F2]",
    subtitle: "text-[#4E6B5E] dark:text-[#A4BFB3]",
    refreshButton:
      "bg-[#EAF2EC] hover:bg-[#DCE9E0] border border-[#D0E0D6] dark:bg-[#24342E] dark:hover:bg-[#2E423A] dark:border-[#385046] text-[#1E4D3B] dark:text-[#DCECE4]",
    addButton:
      "bg-[#B8293D] hover:bg-[#9E1F31] dark:bg-[#C93349] dark:hover:bg-[#DA4258] ring-1 ring-[#E5BC72]/40",
    card: "bg-[#FCFDFB]/95 dark:bg-[#1D2824]/95 border border-[#C6DBCE] dark:border-[#31453D] shadow-[0_10px_32px_-12px_rgba(22,59,45,0.22)] dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)]",
    topAccentBar:
      "bg-gradient-to-r from-[#1E563F] via-[#C22B40] via-55% to-[#C99A45] opacity-90",
  },
  redSheep: {
    mainBg:
      "bg-[#FAF1EC] bg-[radial-gradient(ellipse_at_top_left,_rgba(196,50,50,0.13),_transparent_48%),radial-gradient(ellipse_at_top_right,_rgba(232,163,76,0.16),_transparent_46%),radial-gradient(ellipse_at_bottom,_rgba(217,104,94,0.12),_transparent_52%)] dark:bg-[#1C1A1C] dark:bg-[radial-gradient(ellipse_at_top,_rgba(244,202,123,0.10),_transparent_48%),radial-gradient(ellipse_at_bottom_left,_rgba(217,104,94,0.11),_transparent_52%)]",
    heading: "text-[#4A1C1C] dark:text-[#F8F4F1]",
    subtitle: "text-[#855553] dark:text-[#B9AFAF]",
    refreshButton:
      "bg-[#FAF0EC] hover:bg-[#F3E1DA] border border-[#E7C9C0] dark:bg-[#2F2A2D] dark:hover:bg-[#3A3438] dark:border-[#474044] text-[#7D2626] dark:text-[#EAE3E0]",
    addButton:
      "bg-[#C43232] hover:bg-[#A92626] dark:bg-[#D64545] dark:hover:bg-[#E45555] ring-1 ring-[#F0C273]/45",
    card: "bg-[#FFFDFB]/95 dark:bg-[#252225]/95 border border-[#E9CFC7] dark:border-[#3D373B] shadow-[0_10px_32px_-12px_rgba(145,42,42,0.18)] dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)]",
    topAccentBar:
      "bg-gradient-to-r from-[#C43232] via-[#E15847] via-55% to-[#E5A94C] opacity-90",
  },
};

export function HomePageClient({
  initialViewDate,
  initialSchedules,
}: HomePageClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(
    null,
  );
  const [defaultDate, setDefaultDate] = useState<string | null>(null);
  const [listModalDate, setListModalDate] = useState<string | null>(null);
  const [showDeleteToast, setShowDeleteToast] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const currentViewDate = useCurrentSeoulYearMonth();
  const [selectedViewDate, setSelectedViewDate] = useState<ViewDate | null>(
    null,
  );
  const viewDate = selectedViewDate ?? currentViewDate ?? initialViewDate;
  const initialQueryData =
    viewDate.year === initialViewDate.year &&
    viewDate.month === initialViewDate.month
      ? initialSchedules
      : undefined;

  const { data, isLoading, isError, refetch } = useSchedules(
    viewDate.year,
    viewDate.month,
    {
      initialData: initialQueryData,
    },
  );
  const createMutation = useCreateSchedule();
  const deleteMutation = useDeleteSchedule();
  const updateMutation = useUpdateSchedule();

  const schedules = useMemo(() => data ?? [], [data]);
  const isCalendarLoading = isLoading;

  const prefetchAdjacentSchedules = usePrefetchAdjacentSchedules(
    viewDate.year,
    viewDate.month,
  );

  useEffect(() => {
    if (isLoading) {
      return;
    }
    prefetchAdjacentSchedules();
  }, [isLoading, prefetchAdjacentSchedules]);

  const selectedDaySchedules = useMemo(() => {
    if (!listModalDate) {
      return [];
    }

    return schedules.filter((schedule) => {
      const start = schedule.date;
      const end = schedule.endDate || schedule.date;
      return listModalDate >= start && listModalDate <= end;
    });
  }, [listModalDate, schedules]);

  const handleAdd = async (
    payload: Omit<Schedule, "id" | "createdAt" | "updatedAt">,
  ) => {
    await createMutation.mutateAsync(payload);
    setIsModalOpen(false);
  };

  const handleDelete = async (id: number) => {
    await deleteMutation.mutateAsync(id);
    setShowDeleteToast(true);
    setTimeout(() => setShowDeleteToast(false), 2000);
  };

  const onDateClick = useCallback((date: string) => {
    setDefaultDate(date);
    setIsModalOpen(true);
  }, []);

  const onMonthChange = useCallback((year: number, month: number) => {
    setSelectedViewDate({ year, month });
  }, []);

  const onDateCountClick = useCallback((date: string) => {
    setListModalDate(date);
  }, []);

  const calendarTheme = getCalendarTheme(viewDate.year, viewDate.month);
  const themeStyles = HOME_THEME_STYLES[calendarTheme];

  return (
    <main
      className={`relative h-[100dvh] overflow-hidden flex flex-col pt-2 sm:pt-5 sm:pb-5 sm:px-4 sm:[@media(max-height:600px)]:pt-1 sm:[@media(max-height:600px)]:pb-1 transition-colors duration-300 ${themeStyles.mainBg}`}
    >
      {calendarTheme === "christmas" && <ChristmasSnowfall />}
      <div className="relative z-10 max-w-6xl mx-auto w-full flex-1 flex flex-col min-h-0 overflow-hidden pb-3 px-2 pt-2 sm:pb-0 sm:px-0 sm:pt-0">
        <header className="flex items-center justify-between mb-3 sm:[@media(max-height:600px)]:mb-1.5 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <h1
              className={`flex items-center gap-1.5 text-xl md:text-2xl font-semibold transition-colors ${themeStyles.heading}`}
            >
              {calendarTheme === "christmas" && (
                <HollyCherryIcon className="w-6 h-6 md:w-7 md:h-7 shrink-0" />
              )}
              {calendarTheme === "redSheep" && (
                <RedSheepEmblem className="w-6 h-6 md:w-7 md:h-7 shrink-0" />
              )}
              <span>Fruits Calendar</span>
            </h1>
            <span
              className={`text-xs pt-0.5 transition-colors ${themeStyles.subtitle}`}
            >
              {isCalendarLoading
                ? "불러오는 중..."
                : `총 ${schedules.length}개 일정`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle calendarTheme={calendarTheme} />
            <button
              onClick={() => {
                setIsSpinning(true);
                void refetch().finally(() => {
                  setTimeout(() => setIsSpinning(false), 300);
                });
              }}
              disabled={isSpinning}
              className={`md:hidden p-2 rounded-lg transition-colors ${themeStyles.refreshButton}`}
              aria-label="새로고침"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className={`w-5 h-5 ${isSpinning ? "animate-spin" : ""}`}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => {
                setDefaultDate(null);
                setIsModalOpen(true);
              }}
              className={`text-white shadow-sm rounded-full flex items-center justify-center w-9 h-9 sm:w-auto sm:h-auto sm:px-4 sm:py-2 transition-all ${themeStyles.addButton}`}
              aria-label="일정 추가"
            >
              <span className="text-xl sm:text-base sm:mr-1 font-medium leading-none mb-0.5 sm:mb-0">
                +
              </span>
              <span className="hidden sm:inline text-sm font-medium">
                일정 추가
              </span>
            </button>
          </div>
        </header>

        <section
          className={`relative rounded-2xl p-2 md:p-3 flex-1 min-h-0 flex flex-col overflow-hidden transition-colors duration-300 ${themeStyles.card}`}
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] transition-opacity duration-300 ${themeStyles.topAccentBar}`}
          />
          {isCalendarLoading ? (
            <ScheduleCalendarSkeleton
              year={viewDate.year}
              month={viewDate.month}
              calendarTheme={calendarTheme}
            />
          ) : isError ? (
            <p className="text-sm text-red-500">
              데이터를 불러오는 중 문제가 발생했습니다.
            </p>
          ) : (
            <ScheduleCalendar
              schedules={schedules}
              year={viewDate.year}
              month={viewDate.month}
              calendarTheme={calendarTheme}
              onScheduleClick={setSelectedSchedule}
              onDateClick={onDateClick}
              onMonthChange={onMonthChange}
              onDateCountClick={onDateCountClick}
            />
          )}
        </section>

        {isModalOpen && (
          <ScheduleModal
            onClose={() => setIsModalOpen(false)}
            onSubmit={handleAdd}
            loading={createMutation.isPending}
            defaultDate={defaultDate}
          />
        )}

        {selectedSchedule && (
          <ScheduleDetailModal
            schedule={selectedSchedule}
            onClose={() => setSelectedSchedule(null)}
            onDelete={async () => {
              await handleDelete(selectedSchedule.id);
              setSelectedSchedule(null);
            }}
            isDeleting={deleteMutation.isPending}
            onUpdate={async (updated) => {
              const result = await updateMutation.mutateAsync(updated);
              setSelectedSchedule(result);
            }}
          />
        )}

        {listModalDate && (
          <DayScheduleListModal
            date={listModalDate}
            schedules={selectedDaySchedules}
            onClose={() => setListModalDate(null)}
            onScheduleClick={(schedule) => {
              setListModalDate(null);
              setSelectedSchedule(schedule);
            }}
          />
        )}
      </div>
      {showDeleteToast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2 text-sm text-white shadow-lg">
          일정이 삭제되었습니다
        </div>
      )}
    </main>
  );
}
