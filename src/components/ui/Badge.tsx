import { type HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        neutral:
          "bg-[var(--color-bg-overlay)] text-[var(--color-text-secondary)]",
        accent: "bg-[var(--color-accent-purple)]/20 text-[var(--color-accent-purple)]",
        success: "bg-[var(--color-success)]/20 text-[var(--color-success)]",
        warning: "bg-[var(--color-warning)]/20 text-[var(--color-warning)]",
        danger: "bg-[var(--color-danger)]/20 text-[var(--color-danger)]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
