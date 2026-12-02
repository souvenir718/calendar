"use client";

/** 2027 정미년(붉은 양의 해) 헤더 엠블럼 */
export function RedSheepEmblem({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* 상단 새해 골드 스파클 */}
      <path
        d="M14 1.3L14.65 3.15L16.5 3.8L14.65 4.45L14 6.3L13.35 4.45L11.5 3.8L13.35 3.15L14 1.3Z"
        className="fill-[#D69A38] dark:fill-[#F2C775]"
      />
      {/* 양쪽 귀 */}
      <ellipse
        cx="5.4"
        cy="14.2"
        rx="2.6"
        ry="1.65"
        transform="rotate(-18 5.4 14.2)"
        className="fill-[#A82424] dark:fill-[#C53838]"
      />
      <ellipse
        cx="22.6"
        cy="14.2"
        rx="2.6"
        ry="1.65"
        transform="rotate(18 22.6 14.2)"
        className="fill-[#A82424] dark:fill-[#C53838]"
      />
      {/* 포근한 붉은 양털 실루엣 */}
      <g className="fill-[#C73030] dark:fill-[#DE4747]">
        <circle cx="14" cy="14.8" r="7.4" />
        <circle cx="14" cy="8.5" r="3.2" />
        <circle cx="9.6" cy="9.9" r="3.1" />
        <circle cx="18.4" cy="9.9" r="3.1" />
        <circle cx="7.4" cy="14.2" r="3.2" />
        <circle cx="20.6" cy="14.2" r="3.2" />
        <circle cx="9.2" cy="19.1" r="3.2" />
        <circle cx="18.8" cy="19.1" r="3.2" />
        <circle cx="14" cy="20.7" r="3.4" />
      </g>
      {/* 하단 양털 은은한 음영 */}
      <path
        d="M8.4 20.6C10.1 22.7 12.1 23.7 14 23.7C15.9 23.7 17.9 22.7 19.6 20.6"
        className="stroke-[#9E1F1F]/55 dark:stroke-[#B22C2C]/65"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* 금빛 곡선 양 뿔 */}
      <path
        d="M10.4 10.2C8.4 8.2 6.1 9.1 6.4 11.4C6.6 12.6 7.8 12.9 8.5 12.1"
        className="stroke-[#DFAA49] dark:stroke-[#F4CA7B]"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.6 10.2C19.6 8.2 21.9 9.1 21.6 11.4C21.4 12.6 20.2 12.9 19.5 12.1"
        className="stroke-[#DFAA49] dark:stroke-[#F4CA7B]"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* 따뜻한 크림색 양 얼굴 */}
      <ellipse
        cx="14"
        cy="16.1"
        rx="5.4"
        ry="4.8"
        className="fill-[#FDF0E2] dark:fill-[#F8E7D4]"
      />
      {/* 앞머리 복슬 붉은 양털 */}
      <g className="fill-[#D93D3D] dark:fill-[#EA5959]">
        <circle cx="11.6" cy="11.8" r="1.85" />
        <circle cx="14" cy="11.2" r="2.15" />
        <circle cx="16.4" cy="11.8" r="1.85" />
      </g>
      {/* 눈 */}
      <circle cx="12" cy="15.9" r="0.95" className="fill-[#3D1B1A]" />
      <circle cx="16" cy="15.9" r="0.95" className="fill-[#3D1B1A]" />
      <circle cx="11.7" cy="15.55" r="0.3" fill="white" />
      <circle cx="15.7" cy="15.55" r="0.3" fill="white" />
      {/* 볼터치 */}
      <ellipse
        cx="10.4"
        cy="17.2"
        rx="1.05"
        ry="0.6"
        className="fill-[#EB867E]/65"
      />
      <ellipse
        cx="17.6"
        cy="17.2"
        rx="1.05"
        ry="0.6"
        className="fill-[#EB867E]/65"
      />
      {/* 코와 입 */}
      <path
        d="M13.25 17.3L14 17.95L14.75 17.3M14 17.95V18.7"
        className="stroke-[#6E342E]"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 2027년 1월 1일 셀과 모바일 헤더에 쓰는 미니 붉은 양 아이콘 */
export function RedSheepMiniIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* 붉은 양털 실루엣 */}
      <g className="fill-[#C73030] dark:fill-[#E04B4B]">
        <circle cx="8" cy="8.4" r="4.8" />
        <circle cx="8" cy="4.4" r="2.2" />
        <circle cx="4.8" cy="5.8" r="2.1" />
        <circle cx="11.2" cy="5.8" r="2.1" />
        <circle cx="3.8" cy="8.8" r="2.1" />
        <circle cx="12.2" cy="8.8" r="2.1" />
        <circle cx="5.2" cy="11.8" r="2.1" />
        <circle cx="10.8" cy="11.8" r="2.1" />
        <circle cx="8" cy="12.6" r="2.2" />
      </g>
      {/* 금빛 뿔 */}
      <path
        d="M5.6 5.2C4.2 3.8 2.6 4.4 2.9 6.0"
        className="stroke-[#DFAA49] dark:stroke-[#F4CA7B]"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M10.4 5.2C11.8 3.8 13.4 4.4 13.1 6.0"
        className="stroke-[#DFAA49] dark:stroke-[#F4CA7B]"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      {/* 크림 얼굴 */}
      <ellipse
        cx="8"
        cy="9.5"
        rx="3.6"
        ry="3.1"
        className="fill-[#FDF0E2] dark:fill-[#F8E7D4]"
      />
      {/* 앞머리 양털 */}
      <g className="fill-[#D93D3D] dark:fill-[#EC5C5C]">
        <circle cx="6.6" cy="6.7" r="1.25" />
        <circle cx="8" cy="6.3" r="1.4" />
        <circle cx="9.4" cy="6.7" r="1.25" />
      </g>
      {/* 눈 */}
      <circle cx="6.7" cy="9.4" r="0.65" className="fill-[#3D1B1A]" />
      <circle cx="9.3" cy="9.4" r="0.65" className="fill-[#3D1B1A]" />
      {/* 볼 */}
      <circle cx="5.6" cy="10.3" r="0.55" className="fill-[#EB867E]/65" />
      <circle cx="10.4" cy="10.3" r="0.55" className="fill-[#EB867E]/65" />
    </svg>
  );
}

/** 새해 첫날 코너용 은은한 해돋이 스파클 */
export function NewYearSparkleIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 1.2L9.35 6.1L14.2 7.45L9.35 8.8L8 13.7L6.65 8.8L1.8 7.45L6.65 6.1L8 1.2Z"
        fill="currentColor"
      />
      <circle cx="13" cy="3.2" r="1" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
}
