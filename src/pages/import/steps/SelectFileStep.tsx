import { useRef } from "react";
import { FileSpreadsheet } from "lucide-react";
import { Card } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";

interface SelectFileStepProps {
  onSelect: (file: File) => void;
  error: string | null;
}

export function SelectFileStep({ onSelect, error }: SelectFileStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Card className="flex flex-col items-center gap-4 p-10 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-bg-overlay)]">
        <FileSpreadsheet className="h-6 w-6 text-[var(--color-accent-purple)]" />
      </div>
      <div>
        <p className="font-medium text-[var(--color-text-primary)]">
          Select your MyAnimeList export
        </p>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          An .xlsx or .csv file with Anime name, Watched, and Rating columns.
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.csv"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelect(file);
        }}
      />
      <Button onClick={() => inputRef.current?.click()}>Choose file</Button>
      {error && <p className="text-sm text-[var(--color-danger)]">{error}</p>}
    </Card>
  );
}
