import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../../utils/cn";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-[var(--color-border)] px-8 py-16 text-center",
        className,
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[image:var(--gradient-primary)]/10 bg-[var(--color-bg-overlay)]">
        <Icon className="h-6 w-6 text-[var(--color-accent-purple)]" />
      </div>
      <div className="space-y-1">
        <p className="font-medium text-[var(--color-text-primary)]">
          {title}
        </p>
        {description && (
          <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
            {description}
          </p>
        )}
      </div>
      {action}
    </motion.div>
  );
}
