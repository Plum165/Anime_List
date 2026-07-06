import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard } from "./ChartCard";
import type { ScoreBucket } from "../../database/queries/statisticsQueries";

interface ScoreDistributionChartProps {
  data: ScoreBucket[];
}

export function ScoreDistributionChart({ data }: ScoreDistributionChartProps) {
  const isEmpty = data.every((d) => d.count === 0);

  return (
    <ChartCard
      title="Score Distribution"
      subtitle="How you've rated your library"
      isEmpty={isEmpty}
      emptyMessage="Rate some anime to see this chart."
    >
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis
          dataKey="score"
          tick={{ fill: "var(--color-text-muted)", fontSize: 12 }}
          axisLine={{ stroke: "var(--color-border)" }}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fill: "var(--color-text-muted)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "var(--color-bg-overlay)" }}
          contentStyle={{
            background: "var(--color-bg-elevated)",
            border: "1px solid var(--color-border)",
            borderRadius: 8,
            color: "var(--color-text-primary)",
          }}
          labelFormatter={(score) => `Score ${score}`}
        />
        <Bar dataKey="count" fill="var(--color-chart-seq-3)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartCard>
  );
}
