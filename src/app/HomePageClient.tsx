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

type ViewDate = {
  year: number;
  month: number;
};

type HomePageClientProps = {
  initialViewDate: ViewDate;
  initialSchedules: Schedule[];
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

  const isChristmas = viewDate.month === 12;

  return (
    <main
      className={`relative h-[100dvh] overflow-hidden flex flex-col pt-2 sm:pt-5 sm:pb-5 sm:px-4 transition-colors duration-300 ${
        isChristmas
          ? "bg-[#E9F1EC] bg-[radial-gradient(ellipse_at_top_left,_rgba(30,86,63,0.14),_transparent_48%),radial-gradient(ellipse_at_top_right,_rgba(194,43,64,0.10),_transparent_45%),radial-gradient(ellipse_at_bottom,_rgba(201,154,69,0.14),_transparent_52%)] dark:bg-[#0B1511] dark:bg-[radial-gradient(ellipse_at_top,_rgba(229,188,114,0.11),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(30,86,63,0.22),_transparent_55%)]"
          : "bg-gray-50 dark:bg-slate-900"
      }`}
    >
      {isChristmas && <ChristmasSnowfall />}
      <div className="relative z-10 max-w-6xl mx-auto w-full flex-1 flex flex-col min-h-0 overflow-hidden pb-3 px-2 pt-2 sm:pb-0 sm:px-0 sm:pt-0">
        <header className="flex items-center justify-between mb-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <h1
              className={`flex items-center gap-1.5 text-xl md:text-2xl font-semibold transition-colors ${
                isChristmas
                  ? "text-[#163B2D] dark:text-[#F4EFE6]"
                  : "text-slate-900 dark:text-slate-100"
              }`}
            >
              {isChristmas && (
                <HollyCherryIcon className="w-6 h-6 md:w-7 md:h-7 shrink-0" />
              )}
              <span>Fruits Calendar</span>
            </h1>
            <span
              className={`text-xs pt-0.5 transition-colors ${
                isChristmas
                  ? "text-[#4E6B5E] dark:text-[#98B7A6]"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {isCalendarLoading
                ? "불러오는 중..."
                : `총 ${schedules.length}개 일정`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle isChristmas={isChristmas} />
            <button
              onClick={() => {
                setIsSpinning(true);
                void refetch().finally(() => {
                  setTimeout(() => setIsSpinning(false), 300);
                });
              }}
              disabled={isSpinning}
              className={`md:hidden p-2 rounded-lg transition-colors ${
                isChristmas
                  ? "bg-[#EAF2EC] hover:bg-[#DCE9E0] border border-[#D0E0D6] dark:bg-[#193026] dark:hover:bg-[#234033] dark:border-[#294739] text-[#1E4D3B] dark:text-[#C4DEC9]"
                  : "bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-500 dark:text-gray-400"
              }`}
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
              className={`text-white shadow-sm rounded-full flex items-center justify-center w-9 h-9 sm:w-auto sm:h-auto sm:px-4 sm:py-2 transition-all ${
                isChristmas
                  ? "bg-[#B8293D] hover:bg-[#9E1F31] dark:bg-[#C93349] dark:hover:bg-[#DA4258] ring-1 ring-[#E5BC72]/40"
                  : "bg-indigo-500 hover:bg-indigo-400"
              }`}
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
          className={`relative rounded-2xl p-2 md:p-3 flex-1 min-h-0 flex flex-col overflow-hidden transition-colors duration-300 ${
            isChristmas
              ? "bg-[#FCFDFB]/95 dark:bg-[#12211B]/95 border border-[#C6DBCE] dark:border-[#243D33] shadow-[0_10px_32px_-12px_rgba(22,59,45,0.22)] dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.55)]"
              : "bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700"
          }`}
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] transition-opacity duration-300 ${
              isChristmas
                ? "bg-gradient-to-r from-[#1E563F] via-[#C22B40] via-55% to-[#C99A45] opacity-90"
                : "bg-gradient-to-r from-sky-400 via-indigo-500 via-55% to-violet-400 opacity-85 dark:opacity-80"
            }`}
          />
          {isCalendarLoading ? (
            <ScheduleCalendarSkeleton isChristmas={isChristmas} />
          ) : isError ? (
            <p className="text-sm text-red-500">
              데이터를 불러오는 중 문제가 발생했습니다.
            </p>
          ) : (
            <ScheduleCalendar
              schedules={schedules}
              year={viewDate.year}
              month={viewDate.month}
              isChristmas={isChristmas}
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
