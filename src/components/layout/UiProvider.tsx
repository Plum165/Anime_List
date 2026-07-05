import { createContext, useContext, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { useTheme } from "../../hooks/useTheme";
import { useSidebar } from "../../hooks/useSidebar";
import type { ThemeMode } from "../../types/theme";

interface UiContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

const UiContext = createContext<UiContextValue | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const { collapsed, toggleSidebar } = useSidebar();

  return (
    <UiContext.Provider
      value={{
        theme,
        toggleTheme,
        sidebarCollapsed: collapsed,
        toggleSidebar,
      }}
    >
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </UiContext.Provider>
  );
}

export function useUi() {
  const context = useContext(UiContext);
  if (!context) {
    throw new Error("useUi must be used within a UiProvider");
  }
  return context;
}
