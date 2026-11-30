import { HomePageClient } from "@/app/HomePageClient";
import { getSeoulYearMonth } from "@/lib/date";
import { getCachedSchedules } from "@/lib/scheduleCache";

export const revalidate = 60;

export default async function HomePage() {
  const initialViewDate = getSeoulYearMonth();
  const initialSchedules = await getCachedSchedules(
    initialViewDate.year,
    initialViewDate.month,
  );

  return (
    <HomePageClient
      initialViewDate={initialViewDate}
      initialSchedules={initialSchedules}
    />
  );
}
