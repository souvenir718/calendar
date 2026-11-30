import type { ScheduleCategory } from "@/types/schedule";

export type LeaveCategory = Extract<
  ScheduleCategory,
  "DAY_OFF" | "AM_HALF" | "PM_HALF" | "BIRTHDAY_HALF"
>;

export const LEAVE_CATEGORY_ORDER: readonly LeaveCategory[] = [
  "DAY_OFF",
  "AM_HALF",
  "PM_HALF",
  "BIRTHDAY_HALF",
];

export const LEAVE_CATEGORIES: ReadonlySet<ScheduleCategory> = new Set(
  LEAVE_CATEGORY_ORDER,
);

export function isLeaveCategory(
  category?: string | null,
): category is LeaveCategory {
  return (
    typeof category === "string" &&
    LEAVE_CATEGORIES.has(category as ScheduleCategory)
  );
}

export type CategoryMeta = {
  value: ScheduleCategory;
  /** 드롭다운 선택용 라벨 (예: "연차 / 휴가", "오전 반차") */
  optionLabel: string;
  /** 뱃지·목록·슬랙 요약용 짧은 라벨 (예: "연차", "오전반차") */
  label: string;
  /** 휴가 등록/수정 슬랙 문구용 라벨 (예: "오전 반차") */
  slackLeaveLabel?: string;
  /** 데스크톱 캘린더 셀 제목 앞에 `[라벨]` 접두어 표시 여부 */
  showCalendarPrefix: boolean;
  /** 상세 모달 뱃지 스타일 */
  badgeClassName: string;
  /** 캘린더 바 & 일별 목록 아이템 스타일 */
  cardClassName: string;
};

export const CATEGORY_META: Record<ScheduleCategory, CategoryMeta> = {
  DAY_OFF: {
    value: "DAY_OFF",
    optionLabel: "연차 / 휴가",
    label: "연차",
    slackLeaveLabel: "연차",
    showCalendarPrefix: true,
    badgeClassName:
      "bg-emerald-50 text-emerald-700 border border-emerald-200",
    cardClassName:
      "bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-100 dark:border-emerald-800",
  },
  AM_HALF: {
    value: "AM_HALF",
    optionLabel: "오전 반차",
    label: "오전반차",
    slackLeaveLabel: "오전 반차",
    showCalendarPrefix: true,
    badgeClassName: "bg-sky-50 text-sky-700 border border-sky-200",
    cardClassName:
      "bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-900/30 dark:text-sky-200 dark:border-sky-800",
  },
  PM_HALF: {
    value: "PM_HALF",
    optionLabel: "오후 반차",
    label: "오후반차",
    slackLeaveLabel: "오후 반차",
    showCalendarPrefix: true,
    badgeClassName: "bg-indigo-50 text-indigo-700 border border-indigo-200",
    cardClassName:
      "bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-200 dark:border-indigo-800",
  },
  BIRTHDAY_HALF: {
    value: "BIRTHDAY_HALF",
    optionLabel: "생일 반차",
    label: "생일반차",
    slackLeaveLabel: "생일 반차",
    showCalendarPrefix: true,
    badgeClassName: "bg-pink-50 text-pink-700 border border-pink-200",
    cardClassName:
      "bg-pink-50 text-pink-700 border border-pink-200 dark:bg-pink-900/30 dark:text-pink-200 dark:border-pink-800",
  },
  MEETING: {
    value: "MEETING",
    optionLabel: "미팅",
    label: "미팅",
    showCalendarPrefix: true,
    badgeClassName: "bg-indigo-50 text-indigo-600 border border-indigo-100",
    cardClassName:
      "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-100",
  },
  IMPORTANT: {
    value: "IMPORTANT",
    optionLabel: "중요",
    label: "중요",
    showCalendarPrefix: true,
    badgeClassName: "bg-violet-50 text-violet-700 border border-violet-200",
    cardClassName:
      "bg-violet-50 text-violet-700 border border-violet-200 border-l-4 border-l-violet-500 dark:bg-violet-900/30 dark:text-violet-200 dark:border-violet-800 dark:border-l-violet-500",
  },
  PAYDAY: {
    value: "PAYDAY",
    optionLabel: "월급날",
    label: "월급날",
    showCalendarPrefix: false,
    badgeClassName: "bg-amber-100 text-amber-800 border border-amber-300",
    cardClassName:
      "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-800",
  },
  HOLIDAY: {
    value: "HOLIDAY",
    optionLabel: "공휴일",
    label: "공휴일",
    showCalendarPrefix: false,
    badgeClassName: "bg-red-50 text-red-700 border border-red-200",
    cardClassName:
      "bg-red-50 text-red-700 border border-red-200 border-l-4 border-l-red-500 dark:bg-red-900/30 dark:text-red-200 dark:border-red-800 dark:border-l-red-500",
  },
  OTHER: {
    value: "OTHER",
    optionLabel: "기타",
    label: "기타",
    showCalendarPrefix: false,
    badgeClassName: "bg-slate-50 text-slate-600 border border-slate-200",
    cardClassName:
      "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
  },
};

export const SCHEDULE_CATEGORIES: readonly ScheduleCategory[] = [
  "DAY_OFF",
  "AM_HALF",
  "PM_HALF",
  "BIRTHDAY_HALF",
  "MEETING",
  "IMPORTANT",
  "PAYDAY",
  "HOLIDAY",
  "OTHER",
];

export const CATEGORY_OPTIONS: {
  value: ScheduleCategory;
  label: string;
}[] = SCHEDULE_CATEGORIES.map((value) => ({
  value,
  label: CATEGORY_META[value].optionLabel,
}));

export function getCategoryMeta(category?: ScheduleCategory | null): CategoryMeta {
  if (category && category in CATEGORY_META) {
    return CATEGORY_META[category];
  }
  return CATEGORY_META.OTHER;
}

export function getCategoryPrefix(
  category?: ScheduleCategory | null,
  options?: { calendarOnly?: boolean },
): string {
  if (!category || !(category in CATEGORY_META)) {
    return "";
  }
  const meta = CATEGORY_META[category];
  if (options?.calendarOnly && !meta.showCalendarPrefix) {
    return "";
  }
  return `[${meta.label}] `;
}
