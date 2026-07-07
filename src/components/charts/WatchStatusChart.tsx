import { Card } from "../ui/Card";
import { SectionTitle } from "../ui/SectionTitle";
import type { WatchStatus } from "../../database/types";
import type { WatchStatusCounts } from "../../database/queries/statisticsQueries";

interface WatchStatusChartProps {
  data: WatchStatusCounts;
}

const SEGMENTS: { status: WatchStatus; label: string; color: string }[] = [
  { status: "watching", label: "Watching", color: "var(--color-accent-cyan)" },
  { status: "completed", label: "Completed", color: "var(--color-success)" },
  { status: "plan_to_watch", label: "Plan to Watch", color: "var(--color-text-muted)" },
  { status: "on_hold", label: "On Hold", color: "var(--color-warning)" },
  { status: "dropped", label: "Dropped", color: "var(--color-danger)" },
];

/** A simple multi-segment status bar — watch status is a state, not an
 * arbitrary category, so it uses the reserved status colors rather than the
 * categorical or sequential chart palettes. Naturally responsive (percentage
 * widths), so it doesn't need Recharts' ResponsiveContainer. */
export function WatchStatusChart({ data }: WatchStatusChartProps) {
  const total = SEGMENTS.reduce((sum, s) => sum + data[s.status], 0);

  return (
    <Card className="p-4">
      <SectionTitle title="Watch Status" subtitle="Your library by status" />
      <div className="mt-4 space-y-3">
        {total === 0 ? (
          <p className="text-sm text-[var(--color-text-muted)]">Not enough data yet.</p>
        ) : (
          <>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-[var(--color-bg-overlay)]">
              {SEGMENTS.map((segment) => {
                const count = data[segment.status];
                if (count === 0) return null;
                const pct = (count / total) * 100;
                return (
                  <div
                    key={segment.status}
                    className="h-full"
                    style={{ width: `${pct}%`, backgroundColor: segment.color }}
                    title={`${segment.label}: ${count}`}
                  />
                );
              })}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--color-text-muted)]">
              {SEGMENTS.map((segment) => (
                <span key={segment.status} className="flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: segment.color }}
                  />
                  {segment.label} — {data[segment.status]}
                </span>
              ))}
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
