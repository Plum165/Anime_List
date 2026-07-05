import { Moon, Sun } from "lucide-react";
import { useUi } from "../layout/UiProvider";
import { Button } from "./Button";

export function ThemeSwitcher() {
  const { theme, toggleTheme } = useUi();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
    </Button>
  );
}
