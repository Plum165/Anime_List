import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../../utils/cn";

export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] shadow-sm",
        className,
      )}
      {...props}
    />
  ),
);

Card.displayName = "Card";
