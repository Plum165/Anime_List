import type { LucideIcon } from "lucide-react";
import {
  Home,
  Library,
  Heart,
  Star,
  BarChart3,
  Search,
  Download,
  Settings,
} from "lucide-react";

export interface NavItemConfig {
  label: string;
  path: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { label: "Home", path: "/home", icon: Home },
  { label: "Library", path: "/library", icon: Library },
  { label: "Favorites", path: "/favorites", icon: Heart },
  { label: "Collections", path: "/collections", icon: Star },
  { label: "Statistics", path: "/statistics", icon: BarChart3 },
  { label: "Search", path: "/search", icon: Search },
  { label: "Import", path: "/import", icon: Download },
  { label: "Settings", path: "/settings", icon: Settings },
];
