import { Download } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";

const STEPS = [
  { title: "Select file", description: "Choose your exported MyAnimeList Excel or CSV file." },
  { title: "Preview", description: "Review the rows that will be imported." },
  { title: "Validate", description: "Check for missing or malformed data." },
  { title: "Import", description: "Save your list into the local database." },
  { title: "Fetch metadata", description: "Enrich each entry using the Jikan API." },
  { title: "Download artwork", description: "Cache posters and banners locally." },
];

export default function ImportPage() {
  return (
    <div className="space-y-6">
      <SectionTitle
        title="Import"
        subtitle="Bring your MyAnimeList export into Anime Vault"
      />
      <Card className="p-6">
        <ol className="space-y-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-bg-overlay)] text-sm font-medium text-[var(--color-text-secondary)]">
                {index + 1}
              </span>
              <div>
                <p className="font-medium text-[var(--color-text-primary)]">
                  {step.title}
                </p>
                <p className="text-sm text-[var(--color-text-muted)]">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <Button className="mt-6" disabled>
          <Download className="h-4 w-4" />
          Start Import
        </Button>
        <p className="mt-2 text-xs text-[var(--color-text-muted)]">
          Import isn't wired up yet — this arrives in a future phase.
        </p>
      </Card>
    </div>
  );
}
