import { Card } from "../ui/Card";
import { SectionTitle } from "../ui/SectionTitle";
import type { CompletionBreakdown } from "../../database/queries/statisticsQueries";

interface CompletionStatusChartProps {
  data: CompletionBreakdown;
}

/** A simple two-segment status bar — completion is a state, not an arbitrary
 * category, so it uses the reserved success/neutral status colors rather
 * than the categorical or sequential chart palettes. Naturally responsive
 * (percentage widths), so it doesn't need Recharts' ResponsiveContainer. */
export function CompletionStatusChart({ data }: CompletionStatusChartProps) {
  const total = data.completed + data.notCompleted;
  const completedPct = total > 0 ? (data.completed / total) * 100 : 0;
  const notCompletedPct = 100 - completedPct;

  return (
    <Card className="p-4">
      <SectionTitle title="Completion Status" subtitle="Completed vs. not completed" />
      <div className="mt-4 space-y-3">
        {total === 0 ? (
          <p className="text-sm text-[var(--color-text-muted)]">Not enough data yet.</p>
        ) : (
          <>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-[var(--color-bg-overlay)]">
              <div
                className="h-full bg-[var(--color-success)]"
                style={{ width: `${completedPct}%` }}
                title={`Completed: ${data.completed}`}
              />
              <div className="h-full w-0.5 bg-[var(--color-bg-elevated)]" />
              <div
                className="h-full bg-[var(--color-text-muted)]"
                style={{ width: `${notCompletedPct}%` }}
                title={`Not completed: ${data.notCompleted}`}
              />
            </div>
            <div className="flex justify-between text-xs text-[var(--color-text-muted)]">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--color-success)]" />
                Completed — {data.completed}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--color-text-muted)]" />
                Not completed — {data.notCompleted}
              </span>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
