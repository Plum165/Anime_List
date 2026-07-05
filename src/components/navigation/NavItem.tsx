import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import type { NavItemConfig } from "../../types/navigation";
import { cn } from "../../utils/cn";

interface NavItemProps {
  item: NavItemConfig;
  collapsed: boolean;
}

export function NavItem({ item, collapsed }: NavItemProps) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          isActive
            ? "bg-[var(--color-bg-overlay)] text-[var(--color-text-primary)]"
            : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-overlay)] hover:text-[var(--color-text-primary)]",
        )
      }
    >
      {({ isActive }) => (
        <motion.span
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.97 }}
          className="flex w-full items-center gap-3"
        >
          {isActive && (
            <motion.span
              layoutId="nav-active-indicator"
              className="absolute left-0 h-5 w-1 rounded-full bg-[image:var(--gradient-primary)]"
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
          )}
          <Icon className="h-5 w-5 shrink-0" />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </motion.span>
      )}
    </NavLink>
  );
}
