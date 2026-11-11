import type { ProjectBreakdown } from "@/lib/analytics";

const segments = [
  {
    key: "completed",
    label: "Selesai",
    color: "var(--color-primary-700)",
    dot: "bg-primary-700",
  },
  {
    key: "running",
    label: "Berjalan",
    color: "var(--color-primary-500)",
    dot: "bg-primary-500",
  },
  {
    key: "waiting",
    label: "Menunggu",
    color: "var(--color-sky-400)",
    dot: "bg-sky-400",
  },
  {
    key: "other",
    label: "Lainnya",
    color: "url(#progressHatch)",
    dot: "bg-neutral-100",
  },
] as const;

export function ProjectProgress({ data }: { data: ProjectBreakdown }) {
  const total = Math.max(data.total, 1);

  const arcs = segments.reduce<
    { key: (typeof segments)[number]["key"]; color: string; offset: number }[]
  >((acc, segment) => {
    const previous = acc[acc.length - 1];
    const offset = previous
      ? previous.offset + (data[previous.key] / total) * 100
      : 0;
    return [...acc, { key: segment.key, color: segment.color, offset }];
  }, []);

  const completedPercent = Math.round((data.completed / total) * 100);

  return (
    <div>
      <div
        className="relative mx-auto w-full max-w-[230px]"
        role="img"
        aria-label={`Progres proyek: ${completedPercent}% selesai`}
      >
        <svg viewBox="0 0 210 116" className="w-full" aria-hidden>
          <defs>
            <pattern
              id="progressHatch"
              width="7"
              height="7"
              patternTransform="rotate(45)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="7" height="7" fill="var(--color-neutral-50)" />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="7"
                stroke="var(--color-neutral-500)"
                strokeWidth="1.5"
                opacity="0.35"
              />
            </pattern>
          </defs>
          <path
            d="M 20 104 A 85 85 0 0 1 190 104"
            fill="none"
            stroke="var(--color-neutral-100)"
            strokeWidth="22"
            strokeLinecap="round"
            pathLength={100}
          />
          {arcs.map((arc) => {
            const value = (data[arc.key] / total) * 100;
            if (value <= 0) return null;
            return (
              <path
                key={arc.key}
                d="M 20 104 A 85 85 0 0 1 190 104"
                fill="none"
                stroke={arc.color}
                strokeWidth="22"
                pathLength={100}
                strokeDasharray={`${value} ${100 - value}`}
                strokeDashoffset={-arc.offset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-x-0 bottom-0 text-center">
          <p className="font-heading text-[34px] font-semibold leading-none tracking-tight text-primary-900">
            {completedPercent}%
          </p>
          <p className="mt-1 text-xs leading-tight text-neutral-600">
            {data.completed} dari {data.total} selesai
          </p>
        </div>
      </div>

      <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-neutral-800">
        {segments.slice(0, 3).map((segment) => (
          <li key={segment.key} className="flex items-center gap-1.5">
            <span className={`size-2 rounded-full ${segment.dot}`} />
            {segment.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
