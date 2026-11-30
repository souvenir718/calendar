"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  getSeoulDateKey,
  getSeoulYearMonth,
  SEOUL_TIME_ZONE,
} from "@/lib/date";

const EMPTY_KEY = "";

export type SeoulToday = {
  year: number;
  month: number; // 0-based, matches Date#getMonth()
  day: number;
};

function getServerKey() {
  return EMPTY_KEY;
}

function getMsUntilSeoulMidnight() {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: SEOUL_TIME_ZONE,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false,
  });
  const parts = formatter.formatToParts(new Date());
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);

  const hour = get("hour") % 24;
  const minute = get("minute");
  const second = get("second");
  const msPastMidnight = ((hour * 60 + minute) * 60 + second) * 1000;

  return 24 * 60 * 60 * 1000 - msPastMidnight;
}

function subscribeToSeoulDateChange(callback: () => void) {
  let timer: ReturnType<typeof setTimeout>;

  const scheduleNext = () => {
    // add a 1s buffer so the timer fires just after midnight, not before it
    timer = setTimeout(() => {
      callback();
      scheduleNext();
    }, getMsUntilSeoulMidnight() + 1000);
  };

  scheduleNext();

  return () => clearTimeout(timer);
}

export function useSeoulToday(): SeoulToday | null {
  const dateKey = useSyncExternalStore(
    subscribeToSeoulDateChange,
    getSeoulDateKey,
    getServerKey,
  );

  return useMemo(() => {
    if (dateKey === EMPTY_KEY) {
      return null;
    }

    const [year, month, day] = dateKey.split("-").map(Number);
    return { year, month: month - 1, day };
  }, [dateKey]);
}

function subscribeNoop() {
  return () => {};
}

function getSeoulYearMonthKey() {
  const { year, month } = getSeoulYearMonth();
  return `${year}-${month}`;
}

export function useCurrentSeoulYearMonth(): {
  year: number;
  month: number;
} | null {
  const monthKey = useSyncExternalStore(
    subscribeNoop,
    getSeoulYearMonthKey,
    getServerKey,
  );

  return useMemo(() => {
    if (monthKey === EMPTY_KEY) {
      return null;
    }

    const [year, month] = monthKey.split("-").map(Number);
    return { year, month };
  }, [monthKey]);
}
