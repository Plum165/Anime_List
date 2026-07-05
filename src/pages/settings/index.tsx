import {
  SlidersHorizontal,
  Palette,
  Download,
  HardDrive,
  Database,
  RefreshCw,
  Sparkles,
  Info,
  LifeBuoy,
} from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { Card } from "../../components/ui/Card";

const SETTINGS_SECTIONS = [
  { icon: SlidersHorizontal, title: "General", description: "Language, startup behavior, defaults." },
  { icon: Palette, title: "Appearance", description: "Theme, accent color, layout density." },
  { icon: Download, title: "Import", description: "Default import behavior and file handling." },
  { icon: HardDrive, title: "Cache", description: "Artwork cache size, clear or repair cached images." },
  { icon: Database, title: "Database", description: "Database size, export, backup, and restore." },
  { icon: RefreshCw, title: "Metadata", description: "Refresh rate and source for Jikan metadata." },
  { icon: Sparkles, title: "AI", description: "Optional AI-assisted recommendations and tagging." },
  { icon: Info, title: "About", description: "Version, licenses, and release notes." },
  { icon: LifeBuoy, title: "Support", description: "Report issues or get help." },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <SectionTitle
        title="Settings"
        subtitle="Configure Anime Vault to your liking"
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SETTINGS_SECTIONS.map(({ icon: Icon, title, description }) => (
          <Card key={title} className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-bg-overlay)]">
                <Icon className="h-4 w-4 text-[var(--color-accent-purple)]" />
              </div>
              <p className="font-medium text-[var(--color-text-primary)]">
                {title}
              </p>
            </div>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              {description}
            </p>
          </Card>
        ))}
      </div>
      <p className="text-xs text-[var(--color-text-muted)]">
        These sections are placeholders — settings become functional in a
        future phase.
      </p>
    </div>
  );
}
