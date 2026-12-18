/**
 * Small, dependency-free charts for the admin overview.
 * Single series in one brand hue (aura-500), recessive grid, rounded
 * data-ends on the baseline, a hover/focus tooltip on every mark and an
 * equivalent table for screen readers.
 */
import { useState } from "react";
import { cn } from "~/lib/cn";

export interface WeekBucket { start: Date; count: number }

const DAY = 86_400_000;

/** Monday-start weekly buckets for the last `weeks` weeks (oldest first). */
export function weeklyBuckets(dates: string[], weeks = 12, now = new Date()): WeekBucket[] {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const buckets = Array.from({ length: weeks }, (_, i) => ({
    start: new Date(monday.getTime() - (weeks - 1 - i) * 7 * DAY),
    count: 0,
  }));
  const first = buckets[0]!.start.getTime();
  for (const iso of dates) {
    const t = new Date(iso).getTime();
    if (t < first) continue;
    const i = Math.min(weeks - 1, Math.floor((t - first) / (7 * DAY)));
    buckets[i]!.count += 1;
  }
  return buckets;
}

const shortDate = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(d);

/** Rounds up to a clean axis maximum (1, 2, 5, 10, 20 …). */
function niceMax(n: number) {
  if (n <= 4) return Math.max(n, 1) <= 2 ? 2 : 4;
  const pow = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 2.5, 5, 10].map((m) => m * pow).find((v) => v >= n) ?? n;
}

export function WeeklyBarChart({ data, label }: { data: WeekBucket[]; label: string }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map((d) => d.count)));
  const ticks = [max, max / 2, 0];

  return (
    <figure>
      <div className="flex gap-3">
        {/* Y axis */}
        <div aria-hidden className="relative h-60 w-6 shrink-0 text-right text-[0.6875rem] leading-none text-ink-500 tabular-nums">
          {ticks.map((t, i) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${(i / (ticks.length - 1)) * 100}%` }}>
              {Number.isInteger(t) ? t : ""}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          {/* Grid */}
          <div aria-hidden className="absolute inset-x-0 top-0 flex h-60 flex-col justify-between">
            {ticks.map((t, i) => <span key={t} className={cn("h-px w-full", i === ticks.length - 1 ? "bg-ink-300" : "bg-line")} />)}
          </div>
          {/* Bars */}
          <div className="relative flex h-60 items-end gap-0.5" onMouseLeave={() => setActive(null)}>
            {data.map((d, i) => {
              const h = (d.count / max) * 100;
              const isActive = active === i;
              return (
                <div
                  key={d.start.toISOString()}
                  tabIndex={0}
                  aria-label={`Week of ${shortDate(d.start)}: ${d.count} ${d.count === 1 ? "enquiry" : "enquiries"}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="group relative flex h-full flex-1 cursor-default items-end justify-center rounded-sm focus-visible:outline-offset-1"
                >
                  <span aria-hidden className={cn("absolute inset-0 rounded-sm transition-colors", isActive && "bg-aura-50/80")} />
                  <span
                    aria-hidden
                    style={{ height: d.count ? `max(${h}%, 4px)` : 0 }}
                    className={cn(
                      "relative w-full max-w-9 rounded-t-[4px] transition-[height,background-color] duration-500 ease-aura",
                      isActive ? "bg-aura-700" : "bg-aura-500",
                    )}
                  />
                  {isActive && (
                    <span role="tooltip" className="pointer-events-none absolute bottom-[calc(100%+0.5rem)] left-1/2 z-10 -translate-x-1/2 rounded-md bg-aura-950 px-3 py-2 text-xs whitespace-nowrap text-ivory-50 shadow-lift">
                      <span className="block text-aura-300">Week of {shortDate(d.start)}</span>
                      <span className="font-semibold tabular-nums">{d.count} {d.count === 1 ? "enquiry" : "enquiries"}</span>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          {/* X axis */}
          <div aria-hidden className="mt-2 flex gap-0.5 text-[0.6875rem] text-ink-500">
            {data.map((d, i) => (
              <span key={d.start.toISOString()} className="flex-1 text-center whitespace-nowrap">
                {i % 3 === 0 || i === data.length - 1 ? shortDate(d.start) : ""}
              </span>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="sr-only">{label}</figcaption>
      <table className="sr-only">
        <caption>{label}</caption>
        <thead><tr><th scope="col">Week starting</th><th scope="col">Enquiries</th></tr></thead>
        <tbody>{data.map((d) => <tr key={d.start.toISOString()}><td>{shortDate(d.start)}</td><td>{d.count}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}

export function BreakdownBars({ rows, total }: { rows: { label: string; count: number }[]; total: number }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <ul className="space-y-4">
      {rows.map((r) => {
        const pct = total ? Math.round((r.count / total) * 100) : 0;
        return (
          <li key={r.label} title={`${r.label}: ${r.count} (${pct}%)`}>
            <div className="flex items-baseline justify-between gap-3 text-[0.8125rem]">
              <span className="truncate font-medium text-ink-700">{r.label}</span>
              <span className="shrink-0 text-ink-500 tabular-nums">
                <span className="font-semibold text-ink-900">{r.count}</span> · {pct}%
              </span>
            </div>
            <div aria-hidden className="mt-1.5 h-2 rounded-full bg-ivory-200">
              <div
                className="h-full rounded-full bg-aura-500 transition-[width] duration-700 ease-aura"
                style={{ width: r.count ? `max(${(r.count / max) * 100}%, 0.5rem)` : 0 }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
