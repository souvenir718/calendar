type ScheduleCalendarSkeletonProps = {
    isChristmas?: boolean;
};

export function ScheduleCalendarSkeleton({
    isChristmas = false,
}: ScheduleCalendarSkeletonProps) {
    const surfaceClass = isChristmas
        ? "bg-transparent"
        : "bg-white dark:bg-slate-800";
    const chipClass = isChristmas
        ? "bg-[#E2EDE6] dark:bg-[#1E352B]"
        : "bg-gray-200 dark:bg-slate-700";
    const softChipClass = isChristmas
        ? "bg-[#EDF5F0] dark:bg-[#1A2F26]"
        : "bg-gray-100 dark:bg-slate-700";
    const gridBgClass = isChristmas
        ? "bg-[#DDE8E0] dark:bg-[#20362C] border-[#DDE8E0] dark:border-[#20362C]"
        : "bg-gray-200 dark:bg-slate-700 border-gray-200 dark:border-slate-700";
    const cellBgClass = isChristmas
        ? "bg-white dark:bg-[#13241D]"
        : "bg-white dark:bg-slate-800";

    return (
        <div className={`flex-1 min-h-0 flex flex-col gap-1.5 animate-pulse ${surfaceClass}`}>
            {/* 달력 헤더 스켈레톤 */}
            <div className="flex items-center justify-between mb-1 gap-2 shrink-0">
                <div className="flex items-center gap-2">
                    <div className={`w-12 h-6 rounded-full ${chipClass}`} />
                </div>
                <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-full ${chipClass}`} />
                    <div className={`w-24 h-6 rounded ${chipClass}`} />
                    <div className={`w-7 h-7 rounded-full ${chipClass}`} />
                </div>
                <div className="w-16" />
            </div>

            {/* 요일 헤더 스켈레톤 */}
            <div
                className={`grid grid-cols-7 text-center rounded-md border shrink-0 ${
                    isChristmas
                        ? "bg-[#EDF5F0] border-[#D4E4DA] dark:bg-[#162921]/70 dark:border-[#223B30]"
                        : "bg-gray-50 border-gray-200 dark:bg-slate-900/50 dark:border-slate-700"
                }`}
            >
                {[...Array(7)].map((_, i) => (
                    <div key={i} className="flex justify-center py-1">
                        <div className={`w-4 h-4 rounded ${chipClass}`} />
                    </div>
                ))}
            </div>

            {/* 달력 바디 스켈레톤 (6주 고정) */}
            <div className={`flex-1 min-h-0 grid grid-cols-7 grid-rows-6 gap-[2px] border rounded-md overflow-hidden ${gridBgClass}`}>
                {[...Array(6)].map((_, weekIndex) =>
                    [...Array(7)].map((_, dayIndex) => (
                        <div
                            key={`${weekIndex}-${dayIndex}`}
                            className={`min-h-0 p-1 ${cellBgClass}`}
                        >
                            {/* 날짜 숫자 위치 홀더 */}
                            <div className="flex justify-between mb-1">
                                <div className={`w-5 h-5 rounded-full ${softChipClass}`} />
                            </div>
                            {/* 일정 바 홀더 (랜덤하게 일부만 보이게 하거나 비워둠) */}
                            <div className="hidden sm:block space-y-1 mt-1">
                                <div className={`h-4 rounded w-3/4 ${softChipClass}`} />
                                <div className={`h-4 rounded w-1/2 ${softChipClass}`} />
                            </div>
                            <div className="block sm:hidden space-y-[1px] mt-1">
                                <div className={`h-[10px] rounded w-full ${softChipClass}`} />
                                <div className={`h-[10px] rounded w-2/3 ${softChipClass}`} />
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
