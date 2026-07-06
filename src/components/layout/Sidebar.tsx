import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Library as LibraryIcon } from "lucide-react";
import { NAV_ITEMS } from "../../types/navigation";
import { NavItem } from "../navigation/NavItem";
import { useUi } from "./UiProvider";
import { useStorageStats } from "../../hooks/useStorageStats";

function formatMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUi();
  const { databaseBytes, artworkBytes } = useStorageStats();

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 72 : 240 }}
      transition={{ type: "spring", stiffness: 300, damping: 32 }}
      className="flex h-full shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-bg-elevated)]"
    >
      <div className="flex items-center gap-2 px-4 py-5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[image:var(--gradient-primary)]">
          <LibraryIcon className="h-4 w-4 text-white" />
        </div>
        {!sidebarCollapsed && (
          <span className="truncate font-semibold text-[var(--color-text-primary)]">
            Anime Vault
          </span>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3">
        {NAV_ITEMS.map((item) => (
          <NavItem key={item.path} item={item} collapsed={sidebarCollapsed} />
        ))}
      </nav>

      <div className="border-t border-[var(--color-border)] px-3 py-4">
        {!sidebarCollapsed && (
          <div className="mb-3 space-y-1 px-1 text-xs text-[var(--color-text-muted)]">
            <p>Database: {formatMb(databaseBytes)}</p>
            <p>Artwork cache: {formatMb(artworkBytes)}</p>
            <p>Anime Vault v0.1.0</p>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-overlay)] hover:text-[var(--color-text-primary)]"
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
