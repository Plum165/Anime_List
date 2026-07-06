import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard } from "./ChartCard";
import type { CategoryCount } from "../../database/queries/statisticsQueries";

interface CategoryBarChartProps {
  title: string;
  subtitle?: string;
  data: CategoryCount[];
  emptyMessage?: string;
}

/** Generic top-N horizontal bar chart — reused for both genre and studio analytics. */
export function CategoryBarChart({
  title,
  subtitle,
  data,
  emptyMessage = "Not enough data yet.",
}: CategoryBarChartProps) {
  const height = Math.max(200, data.length * 32 + 40);

  return (
    <ChartCard
      title={title}
      subtitle={subtitle}
      height={height}
      isEmpty={data.length === 0}
      emptyMessage={emptyMessage}
    >
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
        <XAxis
          type="number"
          allowDecimals={false}
          tick={{ fill: "var(--color-text-muted)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={100}
          tick={{ fill: "var(--color-text-secondary)", fontSize: 12 }}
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
        />
        <Bar dataKey="count" fill="var(--color-chart-seq-3)" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ChartCard>
  );
}
