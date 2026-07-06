import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard } from "./ChartCard";
import type { YearCount } from "../../database/queries/statisticsQueries";

interface ReleaseYearChartProps {
  data: YearCount[];
}

export function ReleaseYearChart({ data }: ReleaseYearChartProps) {
  return (
    <ChartCard
      title="Library by Release Year"
      subtitle="When the anime in your collection originally aired"
      isEmpty={data.length === 0}
      emptyMessage="Import anime with known release years to see this chart."
    >
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="releaseYearFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-chart-seq-2)" stopOpacity={0.5} />
            <stop offset="100%" stopColor="var(--color-chart-seq-2)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis
          dataKey="year"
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
          contentStyle={{
            background: "var(--color-bg-elevated)",
            border: "1px solid var(--color-border)",
            borderRadius: 8,
            color: "var(--color-text-primary)",
          }}
        />
        <Area
          type="monotone"
          dataKey="count"
          stroke="var(--color-chart-seq-3)"
          strokeWidth={2}
          fill="url(#releaseYearFill)"
        />
      </AreaChart>
    </ChartCard>
  );
}
