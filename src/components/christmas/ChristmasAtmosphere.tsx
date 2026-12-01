"use client";

import type { CSSProperties } from "react";

type SnowflakeSpec = {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
  crystal?: boolean;
  spin?: number;
  blur?: boolean;
};

// 결정론적(hydration-safe) 눈송이 배치 — 결정체 SVG와 부드러운 눈입자를 조합
const SNOWFLAKES: readonly SnowflakeSpec[] = [
  { id: 1, left: "3%", size: 11, duration: 15, delay: -2.4, drift: 18, opacity: 0.72, crystal: true, spin: 180 },
  { id: 2, left: "9%", size: 3.5, duration: 17, delay: -8.1, drift: -14, opacity: 0.55 },
  { id: 3, left: "15%", size: 5, duration: 12, delay: -4.7, drift: 22, opacity: 0.58, blur: true },
  { id: 4, left: "21%", size: 13, duration: 16.5, delay: -11.2, drift: -20, opacity: 0.64, crystal: true, spin: -160 },
  { id: 5, left: "28%", size: 4, duration: 14, delay: -1.5, drift: 12, opacity: 0.6 },
  { id: 6, left: "35%", size: 10, duration: 18.5, delay: -6.8, drift: -12, opacity: 0.58, crystal: true, spin: 140 },
  { id: 7, left: "42%", size: 4.5, duration: 12.5, delay: -9.3, drift: 20, opacity: 0.6 },
  { id: 8, left: "49%", size: 12, duration: 17, delay: -3.2, drift: -16, opacity: 0.62, crystal: true, spin: -190 },
  { id: 9, left: "56%", size: 5.5, duration: 11.5, delay: -7.5, drift: 24, opacity: 0.52, blur: true },
  { id: 10, left: "63%", size: 10, duration: 15.5, delay: -12.4, drift: -14, opacity: 0.66, crystal: true, spin: 150 },
  { id: 11, left: "70%", size: 4, duration: 13.5, delay: -5.1, drift: 18, opacity: 0.62 },
  { id: 12, left: "76%", size: 13, duration: 18, delay: -10.6, drift: -18, opacity: 0.62, crystal: true, spin: -170 },
  { id: 13, left: "83%", size: 4.5, duration: 12, delay: -2.0, drift: 14, opacity: 0.6 },
  { id: 14, left: "89%", size: 11, duration: 16, delay: -8.9, drift: -20, opacity: 0.68, crystal: true, spin: 160 },
  { id: 15, left: "95%", size: 4, duration: 14.2, delay: -4.1, drift: -14, opacity: 0.62 },
  { id: 16, left: "12%", size: 3.5, duration: 19, delay: -14.0, drift: 10, opacity: 0.48 },
  { id: 17, left: "32%", size: 4, duration: 14.8, delay: -6.2, drift: -18, opacity: 0.56 },
  { id: 18, left: "53%", size: 3, duration: 17.5, delay: -13.1, drift: 15, opacity: 0.5 },
  { id: 19, left: "73%", size: 3.5, duration: 15.2, delay: -0.9, drift: -12, opacity: 0.54 },
  { id: 20, left: "92%", size: 5, duration: 12.2, delay: -9.8, drift: 18, opacity: 0.5, blur: true },
];

export function ChristmasSnowfall() {
  return (
    <div
      aria-hidden="true"
      className="christmas-snow-layer pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {SNOWFLAKES.map((flake) => {
        const style = {
          left: flake.left,
          width: `${flake.size}px`,
          height: `${flake.size}px`,
          animationDuration: `${flake.duration}s`,
          animationDelay: `${flake.delay}s`,
          "--snow-drift": `${flake.drift}px`,
          "--snow-opacity": String(flake.opacity),
          "--snow-spin": `${flake.spin ?? 0}deg`,
        } as CSSProperties;

        if (flake.crystal) {
          return (
            <svg
              key={flake.id}
              style={style}
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="christmas-snowflake absolute -top-4 text-[#7EA79B]/75 drop-shadow-[0_1px_1px_rgba(255,255,255,0.95)] dark:text-white/80 dark:drop-shadow-none"
            >
              <path
                d="M8 1.2V14.8M2.1 4.6L13.9 11.4M13.9 4.6L2.1 11.4M6.4 2.7L8 4.1L9.6 2.7M6.4 13.3L8 11.9L9.6 13.3M2.6 6.7L4.5 6L3.9 4.1M13.4 9.3L11.5 10L12.1 11.9M12.1 4.1L11.5 6L13.4 6.7M3.9 11.9L4.5 10L2.6 9.3"
                stroke="currentColor"
                strokeWidth="1.15"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          );
        }

        return (
          <span
            key={flake.id}
            style={style}
            className={`christmas-snowflake absolute -top-3 rounded-full bg-[#8BB2A6]/75 ring-1 ring-white/90 dark:bg-white/90 dark:ring-[#E5BC72]/25 ${
              flake.blur ? "blur-[0.6px]" : ""
            }`}
          />
        );
      })}
    </div>
  );
}

/** FruitsFamily의 체리 아이덴티티를 겨울 호랑가시(홀리)로 재해석한 헤더 엠블럼 */
export function HollyCherryIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* 왼쪽 호랑가시 잎 */}
      <path
        d="M14 11.5C11.2 7.5 6.8 6.8 3.6 8.3C4.8 10 4.6 12.1 3.4 13.7C5.8 14.2 7.5 15.6 8.7 17.5C10.9 15.6 12.7 13.8 14 11.5Z"
        className="fill-[#1E563F] dark:fill-[#2D7A58]"
      />
      <path
        d="M13.3 11.6L6.3 10.6"
        className="stroke-[#68A889]/70 dark:stroke-[#8ED1B2]/70"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      {/* 오른쪽 호랑가시 잎 */}
      <path
        d="M14 11.5C16.8 7.5 21.2 6.8 24.4 8.3C23.2 10 23.4 12.1 24.6 13.7C22.2 14.2 20.5 15.6 19.3 17.5C17.1 15.6 15.3 13.8 14 11.5Z"
        className="fill-[#174632] dark:fill-[#236548]"
      />
      <path
        d="M14.7 11.6L21.7 10.6"
        className="stroke-[#68A889]/60 dark:stroke-[#8ED1B2]/60"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      {/* 체리/홀리 열매 줄기 */}
      <path
        d="M14 11.2C13.1 13.2 11.6 15 10.7 16.5M14 11.2C14.9 13.2 16.4 15 17.3 16.5"
        className="stroke-[#6E2630] dark:stroke-[#C56E7C]"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      {/* 왼쪽 체리 베리 */}
      <circle
        cx="10.4"
        cy="18.8"
        r="3.7"
        className="fill-[#C22B40] dark:fill-[#DF4359]"
      />
      <circle cx="9.1" cy="17.4" r="1" fill="white" fillOpacity="0.65" />
      {/* 오른쪽 체리 베리 */}
      <circle
        cx="17.6"
        cy="18.8"
        r="3.7"
        className="fill-[#A52034] dark:fill-[#C73348]"
      />
      <circle cx="16.3" cy="17.4" r="1" fill="white" fillOpacity="0.55" />
      {/* 상단 골드 별 포인트 */}
      <path
        d="M14 2.3L14.75 4.55L17 5.3L14.75 6.05L14 8.3L13.25 6.05L11 5.3L13.25 4.55L14 2.3Z"
        className="fill-[#C99A45] dark:fill-[#ECC376]"
      />
    </svg>
  );
}

/** 12월 25일 셀과 월 헤더에 쓰는 절제된 미니 트리 아이콘 */
export function ChristmasTreeIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 1.2L8.45 2.55L9.8 3L8.45 3.45L8 4.8L7.55 3.45L6.2 3L7.55 2.55L8 1.2Z"
        className="fill-[#C99A45] dark:fill-[#ECC376]"
      />
      <path
        d="M8 4.2L4.6 8.3H6.5L3.5 12.2H12.5L9.5 8.3H11.4L8 4.2Z"
        className="fill-[#1E563F] dark:fill-[#3C9A70]"
      />
      <rect
        x="7.1"
        y="12.2"
        width="1.8"
        height="2.2"
        rx="0.4"
        className="fill-[#8B5A3C] dark:fill-[#B58363]"
      />
      <circle cx="7.2" cy="9.7" r="0.7" className="fill-[#D43B4E] dark:fill-[#FF6B7E]" />
      <circle cx="9.3" cy="10.8" r="0.65" className="fill-[#E4B861] dark:fill-[#F6D28B]" />
    </svg>
  );
}

/** 은은한 4각 별 스파클 */
export function HolidaySparkleIcon({ className = "w-3 h-3" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 1.5L9.45 6.55L14.5 8L9.45 9.45L8 14.5L6.55 9.45L1.5 8L6.55 6.55L8 1.5Z"
        fill="currentColor"
      />
    </svg>
  );
}
