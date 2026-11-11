import { formatRupiahCompact } from "@/lib/format";
import type { MonthlyDonation } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export function DonationBars({ data }: { data: MonthlyDonation[] }) {
  const max = Math.max(...data.map((item) => item.value), 1);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const peak = data.reduce(
    (best, item) => (item.value > best.value ? item : best),
    data[0],
  );

  return (
    <div>
      <div className="flex h-[232px] items-end gap-2 sm:gap-3">
        {data.map((item) => {
          const empty = item.value === 0;
          const height = empty ? 118 : Math.max((item.value / max) * 184, 14);
          const isPeak = !empty && item.label === peak?.label;
          const percent = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <div
              key={item.label}
              className="flex flex-1 flex-col items-center gap-3"
            >
              <div className="relative flex w-full flex-1 items-end justify-center">
                {isPeak ? (
                  <span className="absolute -top-1 z-10 rounded-md bg-neutral-50 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-primary-900 ring-1 ring-neutral-100">
                    {percent}%
                  </span>
                ) : null}
                <div
                  className={cn(
                    "w-full max-w-11 rounded-full transition-colors",
                    empty
                      ? "hover:opacity-80"
                      : isPeak
                        ? "bg-primary-700"
                        : "bg-primary-500 hover:bg-primary-700",
                  )}
                  style={
                    empty
                      ? {
                          height: `${height}px`,
                          backgroundColor: "var(--color-neutral-0)",
                          backgroundImage:
                            "repeating-linear-gradient(135deg, var(--color-neutral-100) 0 5px, var(--color-neutral-0) 5px 10px)",
                        }
                      : { height: `${height}px` }
                  }
                  title={`${item.label}: ${formatRupiahCompact(item.value)}`}
                />
              </div>
              <span
                className={cn(
                  "text-xs",
                  isPeak ? "font-semibold text-primary-900" : "text-neutral-600",
                )}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-neutral-600">
        Puncak penerimaan: {peak?.label} · {formatRupiahCompact(peak?.value ?? 0)}.
        Batang bergaris berarti belum ada donasi.
      </p>
    </div>
  );
}
