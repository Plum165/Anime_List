import type { ReactElement } from "react";
import { ResponsiveContainer } from "recharts";
import { Card } from "../ui/Card";
import { SectionTitle } from "../ui/SectionTitle";

interface ChartCardProps {
  title: string;
  subtitle?: string;
  height?: number;
  isEmpty?: boolean;
  emptyMessage?: string;
  children: ReactElement;
}

/** Shared wrapper every chart is built on — resizing and the empty-data
 * fallback are written once here rather than per chart. */
export function ChartCard({
  title,
  subtitle,
  height = 280,
  isEmpty,
  emptyMessage = "Not enough data yet.",
  children,
}: ChartCardProps) {
  return (
    <Card className="p-4">
      <SectionTitle title={title} subtitle={subtitle} />
      <div className="mt-4" style={{ height }}>
        {isEmpty ? (
          <div className="flex h-full items-center justify-center text-sm text-[var(--color-text-muted)]">
            {emptyMessage}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {children}
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
