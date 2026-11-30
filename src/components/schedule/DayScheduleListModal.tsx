"use client";

import type { Schedule } from "@/types/schedule";
import { getCategoryMeta, getCategoryPrefix } from "@/constants/categories";
import { ModalShell } from "./ModalShell";

type DayScheduleListModalProps = {
  date: string;
  schedules: Schedule[];
  onClose: () => void;
  onScheduleClick: (schedule: Schedule) => void;
};

export function DayScheduleListModal({
  date,
  schedules,
  onClose,
  onScheduleClick,
}: DayScheduleListModalProps) {
  return (
    <ModalShell label="날짜별 일정" onClose={onClose} busy={false}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-slate-700 shrink-0">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          {date} 일정
          <span className="ml-2 text-xs font-normal text-gray-500 dark:text-gray-400">
            총 {schedules.length}개
          </span>
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 text-sm p-1"
        >
          ✕
        </button>
      </div>

      <div className="p-2 overflow-y-auto flex-1">
        {schedules.length === 0 ? (
          <div className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
            일정이 없습니다.
          </div>
        ) : (
          <div className="space-y-1">
            {schedules.map((schedule) => (
              <button
                type="button"
                key={schedule.id}
                className={`w-full text-left rounded-lg px-3 py-2 cursor-pointer transition-colors flex items-center gap-2 ${
                  getCategoryMeta(schedule.category).cardClassName
                } hover:brightness-95`}
                onClick={() => {
                  onScheduleClick(schedule);
                }}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium break-words">
                    {getCategoryPrefix(schedule.category)}
                    {schedule.title}
                  </div>
                  {schedule.time && (
                    <div className="text-xs opacity-80 mt-0.5">
                      {schedule.time}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-200 dark:border-slate-700 shrink-0">
        <button
          onClick={onClose}
          className="w-full py-2 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-700 dark:text-slate-200 rounded-lg text-sm font-medium transition-colors"
        >
          닫기
        </button>
      </div>
    </ModalShell>
  );
}
