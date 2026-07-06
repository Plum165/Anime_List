import type { LucideIcon } from "lucide-react";
import { Card } from "./Card";

interface StatsCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  caption?: string;
}

export function StatsCard({ icon: Icon, label, value, caption }: StatsCardProps) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
        <Icon className="h-4 w-4 text-[var(--color-accent-purple)]" />
        {label}
      </div>
      <p className="mt-2 text-2xl font-semibold text-[var(--color-text-primary)]">
        {value}
      </p>
      {caption && (
        <p className="mt-1 text-xs text-[var(--color-text-muted)]">{caption}</p>
      )}
    </Card>
  );
}
