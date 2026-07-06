import { useState } from "react";
import { SectionTitle } from "../ui/SectionTitle";
import { Button } from "../ui/Button";

interface NotesEditorProps {
  initialNotes: string | null;
  onSave: (notes: string) => Promise<void>;
}

export function NotesEditor({ initialNotes, onSave }: NotesEditorProps) {
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-3">
      <SectionTitle title="Notes" />
      <textarea
        value={notes}
        onChange={(e) => {
          setNotes(e.target.value);
          setSaved(false);
        }}
        placeholder="Your private notes about this anime..."
        rows={4}
        className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-overlay)] p-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-accent-purple)]"
      />
      <div className="flex items-center gap-3">
        <Button
          size="sm"
          onClick={async () => {
            await onSave(notes);
            setSaved(true);
          }}
        >
          Save
        </Button>
        {saved && <span className="text-xs text-[var(--color-success)]">Saved</span>}
      </div>
    </div>
  );
}
