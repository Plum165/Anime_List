import { Star } from "lucide-react";
import { cn } from "../../utils/cn";

interface RatingBadgeProps {
  score: number;
  variant?: "user" | "mal";
  className?: string;
}

export function RatingBadge({ score, variant = "user", className }: RatingBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        variant === "user"
          ? "bg-[var(--color-accent-purple)]/20 text-[var(--color-accent-purple)]"
          : "bg-[var(--color-bg-overlay)] text-[var(--color-text-secondary)]",
        className,
      )}
    >
      <Star className="h-3 w-3 fill-current" />
      {score}
    </span>
  );
}
