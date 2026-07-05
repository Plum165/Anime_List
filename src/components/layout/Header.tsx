import { useLocation, useNavigate } from "react-router-dom";
import { Bell, Settings } from "lucide-react";
import { NAV_ITEMS } from "../../types/navigation";
import { SearchBar } from "../ui/SearchBar";
import { Button } from "../ui/Button";
import { ThemeSwitcher } from "../ui/ThemeSwitcher";

function usePageTitle() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/details")) return "Details";
  const match = NAV_ITEMS.find((item) => pathname.startsWith(item.path));
  return match?.label ?? "Anime Vault";
}

export function Header() {
  const title = usePageTitle();
  const navigate = useNavigate();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-6">
      <h1 className="text-lg font-semibold text-[var(--color-text-primary)]">
        {title}
      </h1>

      <div className="flex flex-1 items-center justify-end gap-3">
        <SearchBar placeholder="Search your library..." disabled />
        <Button variant="ghost" size="icon" aria-label="Notifications" disabled>
          <Bell className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Settings"
          onClick={() => navigate("/settings")}
        >
          <Settings className="h-4 w-4" />
        </Button>
        <ThemeSwitcher />
      </div>
    </header>
  );
}
