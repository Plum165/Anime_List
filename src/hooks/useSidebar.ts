import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "anime-vault-sidebar-collapsed";

function getInitialCollapsed(): boolean {
  return localStorage.getItem(STORAGE_KEY) === "true";
}

export function useSidebar() {
  const [collapsed, setCollapsed] = useState<boolean>(getInitialCollapsed);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(collapsed));
  }, [collapsed]);

  const toggleSidebar = useCallback(() => {
    setCollapsed((current) => !current);
  }, []);

  return { collapsed, toggleSidebar };
}
