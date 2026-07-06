import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";

export interface DropdownOption {
  value: string;
  label: string;
}

interface DropdownProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "className"> {
  options: DropdownOption[];
  className?: string;
}

export function Dropdown({ options, className, ...props }: DropdownProps) {
  return (
    <div className={cn("relative inline-block", className)}>
      <select
        className="h-9 w-full appearance-none rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-overlay)] pl-3 pr-8 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent-purple)]"
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
    </div>
  );
}
