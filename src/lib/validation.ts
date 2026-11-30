import type { ScheduleCategory } from "@/types/schedule";

const VALID_CATEGORIES: ReadonlySet<string> = new Set<ScheduleCategory>([
  "DAY_OFF",
  "AM_HALF",
  "PM_HALF",
  "BIRTHDAY_HALF",
  "MEETING",
  "IMPORTANT",
  "PAYDAY",
  "HOLIDAY",
  "OTHER",
]);

const YMD_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const POSITIVE_INT_REGEX = /^\d+$/;

const MAX_TITLE_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 1000;
const MIN_YEAR = 2000;
const MAX_YEAR = 2100;

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export function parsePositiveIntId(raw: string): number | null {
  if (!POSITIVE_INT_REGEX.test(raw)) {
    return null;
  }
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value <= 0) {
    return null;
  }
  return value;
}

export function parseYearMonthParams(
  yearParam: string | null,
  monthParam: string | null,
): ValidationResult<{ year?: number; month?: number }> {
  if (yearParam === null && monthParam === null) {
    return { ok: true, data: {} };
  }

  if (yearParam === null || monthParam === null) {
    return { ok: false, error: "year와 month는 함께 전달해야 합니다." };
  }

  if (!POSITIVE_INT_REGEX.test(yearParam) || !POSITIVE_INT_REGEX.test(monthParam)) {
    return { ok: false, error: "year와 month는 유효한 숫자여야 합니다." };
  }

  const year = Number(yearParam);
  const month = Number(monthParam);

  if (year < MIN_YEAR || year > MAX_YEAR) {
    return {
      ok: false,
      error: `year는 ${MIN_YEAR}~${MAX_YEAR} 범위여야 합니다.`,
    };
  }

  if (month < 1 || month > 12) {
    return { ok: false, error: "month는 1~12 범위여야 합니다." };
  }

  return { ok: true, data: { year, month } };
}

export function isValidYmd(value: unknown): value is string {
  if (typeof value !== "string" || !YMD_REGEX.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function isValidTime(value: unknown): value is string {
  return typeof value === "string" && TIME_REGEX.test(value);
}

export function isValidScheduleCategory(
  value: unknown,
): value is ScheduleCategory {
  return typeof value === "string" && VALID_CATEGORIES.has(value);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseOptionalEmployeeId(
  value: unknown,
): ValidationResult<number | null | undefined> {
  if (value === undefined) {
    return { ok: true, data: undefined };
  }
  if (value === null || value === "") {
    return { ok: true, data: null };
  }
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value) || value <= 0) {
      return { ok: false, error: "유효하지 않은 employeeId입니다." };
    }
    return { ok: true, data: value };
  }
  if (typeof value === "string") {
    const parsed = parsePositiveIntId(value);
    if (parsed === null) {
      return { ok: false, error: "유효하지 않은 employeeId입니다." };
    }
    return { ok: true, data: parsed };
  }
  return { ok: false, error: "유효하지 않은 employeeId입니다." };
}

export type ValidatedCreateSchedule = {
  title?: string;
  date: string;
  endDate: string | null;
  time: string | null;
  description: string | null;
  category: ScheduleCategory;
  employeeId: number | null;
  sendSlack?: boolean;
};

export function validateCreateSchedulePayload(
  body: unknown,
): ValidationResult<ValidatedCreateSchedule> {
  if (!isPlainObject(body)) {
    return { ok: false, error: "요청 본문이 올바르지 않습니다." };
  }

  let category: ScheduleCategory = "OTHER";
  if (body.category !== undefined) {
    if (!isValidScheduleCategory(body.category)) {
      return { ok: false, error: "유효하지 않은 category입니다." };
    }
    category = body.category;
  }

  if (!isValidYmd(body.date)) {
    return { ok: false, error: "date는 YYYY-MM-DD 형식이어야 합니다." };
  }

  let endDate: string | null = null;
  if (body.endDate !== undefined && body.endDate !== null && body.endDate !== "") {
    if (!isValidYmd(body.endDate)) {
      return { ok: false, error: "endDate는 YYYY-MM-DD 형식이어야 합니다." };
    }
    if (body.endDate < body.date) {
      return { ok: false, error: "종료일은 시작일보다 앞설 수 없습니다." };
    }
    endDate = body.endDate;
  }

  let time: string | null = null;
  if (body.time !== undefined && body.time !== null && body.time !== "") {
    if (!isValidTime(body.time)) {
      return { ok: false, error: "time은 HH:MM 형식이어야 합니다." };
    }
    time = body.time;
  }

  let title: string | undefined;
  if (body.title !== undefined && body.title !== null) {
    if (typeof body.title !== "string") {
      return { ok: false, error: "title은 문자열이어야 합니다." };
    }
    const trimmed = body.title.trim();
    if (trimmed.length > MAX_TITLE_LENGTH) {
      return {
        ok: false,
        error: `제목은 최대 ${MAX_TITLE_LENGTH}자까지 입력할 수 있습니다.`,
      };
    }
    if (trimmed.length > 0) {
      title = trimmed;
    }
  }

  let description: string | null = null;
  if (body.description !== undefined && body.description !== null) {
    if (typeof body.description !== "string") {
      return { ok: false, error: "description은 문자열이어야 합니다." };
    }
    if (body.description.length > MAX_DESCRIPTION_LENGTH) {
      return {
        ok: false,
        error: `설명은 최대 ${MAX_DESCRIPTION_LENGTH}자까지 입력할 수 있습니다.`,
      };
    }
    description = body.description.trim().length > 0 ? body.description : null;
  }

  const parsedEmployeeId = parseOptionalEmployeeId(body.employeeId);
  if (!parsedEmployeeId.ok) {
    return parsedEmployeeId;
  }

  if (body.sendSlack !== undefined && typeof body.sendSlack !== "boolean") {
    return { ok: false, error: "sendSlack은 boolean이어야 합니다." };
  }

  return {
    ok: true,
    data: {
      title,
      date: body.date,
      endDate,
      time,
      description,
      category,
      employeeId: parsedEmployeeId.data ?? null,
      sendSlack: body.sendSlack,
    },
  };
}

export type ValidatedUpdateSchedule = {
  title?: string;
  date?: string;
  endDate?: string | null;
  time?: string | null;
  description?: string | null;
  category?: ScheduleCategory;
  employeeId?: number | null;
  sendSlack?: boolean;
};

export function validateUpdateSchedulePayload(
  body: unknown,
): ValidationResult<ValidatedUpdateSchedule> {
  if (!isPlainObject(body)) {
    return { ok: false, error: "요청 본문이 올바르지 않습니다." };
  }

  const data: ValidatedUpdateSchedule = {};

  if (body.category !== undefined) {
    if (!isValidScheduleCategory(body.category)) {
      return { ok: false, error: "유효하지 않은 category입니다." };
    }
    data.category = body.category;
  }

  if (body.date !== undefined) {
    if (!isValidYmd(body.date)) {
      return { ok: false, error: "date는 YYYY-MM-DD 형식이어야 합니다." };
    }
    data.date = body.date;
  }

  if (body.endDate !== undefined) {
    if (body.endDate === null || body.endDate === "") {
      data.endDate = null;
    } else if (isValidYmd(body.endDate)) {
      data.endDate = body.endDate;
    } else {
      return { ok: false, error: "endDate는 YYYY-MM-DD 형식이어야 합니다." };
    }
  }

  if (body.time !== undefined) {
    if (body.time === null || body.time === "") {
      data.time = null;
    } else if (isValidTime(body.time)) {
      data.time = body.time;
    } else {
      return { ok: false, error: "time은 HH:MM 형식이어야 합니다." };
    }
  }

  if (body.title !== undefined) {
    if (typeof body.title !== "string") {
      return { ok: false, error: "title은 문자열이어야 합니다." };
    }
    const trimmed = body.title.trim();
    if (trimmed.length === 0) {
      return { ok: false, error: "제목은 비워둘 수 없습니다." };
    }
    if (trimmed.length > MAX_TITLE_LENGTH) {
      return {
        ok: false,
        error: `제목은 최대 ${MAX_TITLE_LENGTH}자까지 입력할 수 있습니다.`,
      };
    }
    data.title = trimmed;
  }

  if (body.description !== undefined) {
    if (body.description === null) {
      data.description = null;
    } else if (typeof body.description === "string") {
      if (body.description.length > MAX_DESCRIPTION_LENGTH) {
        return {
          ok: false,
          error: `설명은 최대 ${MAX_DESCRIPTION_LENGTH}자까지 입력할 수 있습니다.`,
        };
      }
      data.description =
        body.description.trim().length > 0 ? body.description : null;
    } else {
      return { ok: false, error: "description은 문자열이어야 합니다." };
    }
  }

  const parsedEmployeeId = parseOptionalEmployeeId(body.employeeId);
  if (!parsedEmployeeId.ok) {
    return parsedEmployeeId;
  }
  if (parsedEmployeeId.data !== undefined) {
    data.employeeId = parsedEmployeeId.data;
  }

  if (body.sendSlack !== undefined) {
    if (typeof body.sendSlack !== "boolean") {
      return { ok: false, error: "sendSlack은 boolean이어야 합니다." };
    }
    data.sendSlack = body.sendSlack;
  }

  return { ok: true, data };
}
