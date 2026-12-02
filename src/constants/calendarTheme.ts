export type CalendarTheme = "default" | "christmas" | "redSheep";

/**
 * 현재 보고 있는 연·월에 맞는 캘린더 시즌 테마를 반환합니다.
 * - 매년 12월: 크리스마스 테마
 * - 2027년 1월: 정미년(丁未年) 붉은 양의 해 테마
 */
export function getCalendarTheme(year: number, month: number): CalendarTheme {
  if (month === 12) {
    return "christmas";
  }

  if (year === 2027 && month === 1) {
    return "redSheep";
  }

  return "default";
}
