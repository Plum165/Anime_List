import { useEffect, useState } from "react";
import { Dialog } from "../ui/Dialog";
import { Button } from "../ui/Button";
import { metadataService } from "../../services/metadata/MetadataService";
import {
  createManualAnimeEntry,
  createMatchedAnimeEntry,
  updateAnimeEntry,
} from "../../services/manualEntry/manualEntryService";
import { upsertAnime } from "../../database/queries/animeQueries";
import { getSeasonGroupDetail } from "../../database/queries/seasonGroupQueries";
import type { WatchStatus } from "../../database/types";
import type { AnimeMetadata } from "../../services/metadata/types/AnimeMetadata";

const STATUS_OPTIONS: { value: WatchStatus; label: string }[] = [
  { value: "watching", label: "Watching" },
  { value: "completed", label: "Completed" },
  { value: "plan_to_watch", label: "Plan to Watch" },
  { value: "on_hold", label: "On Hold" },
  { value: "dropped", label: "Dropped" },
];

const fieldClass =
  "mt-1 h-9 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-overlay)] px-3 text-sm text-[var(--color-text-primary)] disabled:opacity-60";

interface AddEditAnimeDialogProps {
  open: boolean;
  onClose: () => void;
  seasonGroupId?: number;
  onSaved: (seasonGroupId: number) => void;
}

export function AddEditAnimeDialog({
  open,
  onClose,
  seasonGroupId,
  onSaved,
}: AddEditAnimeDialogProps) {
  const isEdit = seasonGroupId !== undefined;

  const [title, setTitle] = useState("");
  const [watchStatus, setWatchStatus] = useState<WatchStatus>("plan_to_watch");
  const [score, setScore] = useState("");
  const [episodes, setEpisodes] = useState("");
  const [notes, setNotes] = useState("");
  const [isSynthetic, setIsSynthetic] = useState(true);
  const [representativeAnimeId, setRepresentativeAnimeId] = useState<number | null>(null);

  const [searchResults, setSearchResults] = useState<AnimeMetadata[] | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<AnimeMetadata | null>(null);
  const [groupRelatedSeasons, setGroupRelatedSeasons] = useState(true);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSearchResults(null);
    setSelectedMatch(null);
    setMessage(null);

    if (isEdit && seasonGroupId !== undefined) {
      getSeasonGroupDetail(seasonGroupId).then((detail) => {
        if (!detail) return;
        setTitle(detail.display_title);
        setWatchStatus(detail.watch_status);
        setScore(detail.user_score != null ? String(detail.user_score) : "");
        setEpisodes(
          detail.representativeAnime.episodes != null
            ? String(detail.representativeAnime.episodes)
            : "",
        );
        setNotes(detail.notes ?? "");
        setIsSynthetic(detail.representativeAnime.anime_id < 0);
        setRepresentativeAnimeId(detail.representativeAnime.anime_id);
      });
    } else {
      setTitle("");
      setWatchStatus("plan_to_watch");
      setScore("");
      setEpisodes("");
      setNotes("");
      setIsSynthetic(true);
      setRepresentativeAnimeId(null);
    }
  }, [open, isEdit, seasonGroupId]);

  async function handleSearch() {
    if (!title.trim()) return;
    setSearching(true);
    setMessage(null);
    try {
      const results = await metadataService.searchAnime(title.trim(), 5);
      setSearchResults(results);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Search failed.");
    } finally {
      setSearching(false);
    }
  }

  function pickMatch(anime: AnimeMetadata) {
    setSelectedMatch(anime);
    setSearchResults(null);
    setTitle(anime.titleEnglish || anime.title);
    setEpisodes(anime.episodes != null ? String(anime.episodes) : "");
  }

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    try {
      const parsedScore = score ? Number(score) : null;
      const parsedEpisodes = episodes ? Number(episodes) : null;

      if (isEdit && seasonGroupId !== undefined && representativeAnimeId != null) {
        await updateAnimeEntry(seasonGroupId, representativeAnimeId, {
          watchStatus,
          score: parsedScore,
          notes,
          ...(isSynthetic ? { title, episodes: parsedEpisodes } : {}),
        });
        onSaved(seasonGroupId);
        onClose();
        return;
      }

      if (selectedMatch) {
        await upsertAnime(selectedMatch);
        const result = await createMatchedAnimeEntry(
          selectedMatch.malId,
          {
            watchStatus,
            score: parsedScore,
            notes,
          },
          groupRelatedSeasons,
        );
        if (result.isDuplicate) {
          setMessage("This anime is already in your library.");
        }
        onSaved(result.seasonGroupId);
        onClose();
        return;
      }

      if (!title.trim()) {
        setMessage("Please enter a title.");
        setSaving(false);
        return;
      }

      const result = await createManualAnimeEntry({
        title: title.trim(),
        watchStatus,
        score: parsedScore,
        episodes: parsedEpisodes,
        notes,
      });
      onSaved(result.seasonGroupId);
      onClose();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  const titleLocked = isEdit && !isSynthetic;
  const episodesLocked = titleLocked || selectedMatch !== null;

  return (
    <Dialog open={open} onClose={onClose} title={isEdit ? "Edit Anime" : "Add Anime"}>
      <div className="space-y-3">
        <div>
          <label className="text-xs text-[var(--color-text-muted)]">Title</label>
          <div className="mt-1 flex gap-2">
            <input
              value={title}
              disabled={titleLocked}
              onChange={(e) => {
                setTitle(e.target.value);
                setSelectedMatch(null);
              }}
              className={fieldClass.replace("mt-1 ", "")}
            />
            {!isEdit && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={searching || !title.trim()}
                onClick={handleSearch}
              >
                {searching ? "Searching..." : "Search MAL"}
              </Button>
            )}
          </div>
        </div>

        {searchResults && (
          <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-[var(--color-border)] p-1">
            {searchResults.length === 0 && (
              <p className="p-2 text-xs text-[var(--color-text-muted)]">
                No matches found — continue manually below.
              </p>
            )}
            {searchResults.map((anime) => (
              <button
                key={anime.malId}
                onClick={() => pickMatch(anime)}
                className="block w-full rounded-lg px-2 py-1.5 text-left text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-bg-overlay)]"
              >
                {anime.titleEnglish || anime.title}{" "}
                <span className="text-xs text-[var(--color-text-muted)]">
                  ({anime.year ?? "?"})
                </span>
              </button>
            ))}
          </div>
        )}

        {selectedMatch && (
          <p className="text-xs text-[var(--color-accent-purple)]">
            Matched: {selectedMatch.titleEnglish || selectedMatch.title} — poster and
            episode count will be fetched automatically.
          </p>
        )}

        {selectedMatch && (
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-overlay)] p-3 text-sm text-[var(--color-text-primary)]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={groupRelatedSeasons}
                onChange={(event) => setGroupRelatedSeasons(event.target.checked)}
                className="h-4 w-4 rounded border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-accent-purple)]"
              />
              Group related seasons into the same entry
            </label>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Disable this if the selected title should remain separate from related series.
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-[var(--color-text-muted)]">Status</label>
            <select
              value={watchStatus}
              onChange={(e) => setWatchStatus(e.target.value as WatchStatus)}
              className={fieldClass}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-[var(--color-text-muted)]">Score (1-10)</label>
            <input
              type="number"
              min={1}
              max={10}
              value={score}
              onChange={(e) => setScore(e.target.value)}
              className={fieldClass}
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-[var(--color-text-muted)]">Episodes</label>
          <input
            type="number"
            min={0}
            value={episodes}
            disabled={episodesLocked}
            onChange={(e) => setEpisodes(e.target.value)}
            className={fieldClass}
          />
        </div>

        <div>
          <label className="text-xs text-[var(--color-text-muted)]">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="mt-1 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-overlay)] p-3 text-sm text-[var(--color-text-primary)]"
          />
        </div>

        {message && <p className="text-xs text-[var(--color-warning)]">{message}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={saving} onClick={handleSave}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
