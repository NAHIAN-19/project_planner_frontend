import { ThemedPicture } from "@/components/marketing/themed-picture";

/** The dashboard, with a tighter crop below 1024px so the text stays readable. */
export function Showcase() {
  return (
    <ThemedPicture
      name="dashboard"
      alt="Project Planner dashboard: open tasks, a task list with due dates, project progress and who's around now"
      width={3200}
      height={2000}
      sizes="(min-width: 1280px) 1104px, (min-width: 768px) 92vw, 100vw"
      phone={[1700, 1680, "(max-width: 1023px)"]}
    />
  );
}
