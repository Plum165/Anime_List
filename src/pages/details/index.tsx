import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { ask } from "@tauri-apps/plugin-dialog";
import {
  Heart,
  RefreshCw,
  ExternalLink,
  Share2,
  FolderPlus,
  Film,
  Pencil,
  Trash2,
} from "lucide-react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { Button } from "../../components/ui/Button";
import { GenreBadge } from "../../components/ui/GenreBadge";
import { EmptyState } from "../../components/ui/EmptyState";
import { HeroBanner } from "../../components/details/HeroBanner";
import { SeasonList } from "../../components/details/SeasonList";
import { RelatedAnimeRow } from "../../components/details/RelatedAnimeRow";
import { RecommendationsRow } from "../../components/details/RecommendationsRow";
import { TrailerEmbed } from "../../components/details/TrailerEmbed";
import { NotesEditor } from "../../components/details/NotesEditor";
import { TagInput } from "../../components/details/TagInput";
import { AddToCollectionDialog } from "../../components/dialogs/AddToCollectionDialog";
import { AddEditAnimeDialog } from "../../components/dialogs/AddEditAnimeDialog";
import { useSeasonGroupDetail } from "../../hooks/useSeasonGroupDetail";
import { deleteAnimeEntry } from "../../services/manualEntry/manualEntryService";
import { mapJikanAnime } from "../../services/metadata/mappers/jikanMapper";
import type { AnimeMetadata } from "../../services/metadata/types/AnimeMetadata";
import type { JikanAnime } from "../../services/jikan/types";

function parseRelations(rawJson: string | null): AnimeMetadata["relations"] {
  if (!rawJson) return [];
  try {
    const parsed = JSON.parse(rawJson) as AnimeMetadata | JikanAnime;
    return ("malId" in parsed ? parsed : mapJikanAnime(parsed)).relations ?? [];
  } catch {
    return [];
  }
}

export default function DetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const seasonGroupId = id ? Number(id) : undefined;
  const { detail, loading, toggleFavorite, saveNotes, saveTags, refreshMetadata, refresh } =
    useSeasonGroupDetail(seasonGroupId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!seasonGroupId) return;
    const confirmed = await ask(
      "This permanently removes this anime from your library. This cannot be undone. Continue?",
      { title: "Delete Anime", kind: "warning" },
    );
    if (!confirmed) return;
    setDeleting(true);
    await deleteAnimeEntry(seasonGroupId);
    navigate("/library");
  }

  if (loading) return null;

  if (!detail) {
    return (
      <EmptyState
        icon={Film}
        title="Anime not found"
        description="This entry may have been removed from your library."
      />
    );
  }

  const anime = detail.representativeAnime;
  const malUrl = `https://myanimelist.net/anime/${anime.anime_id}`;

  return (
    <div className="space-y-6 pb-6">
      <HeroBanner
        title={detail.display_title}
        posterUrl={anime.poster_url_large ?? anime.poster_url}
        year={anime.year}
        malScore={anime.mal_score}
        userScore={detail.user_score}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={detail.is_favorite ? "secondary" : "outline"}
          onClick={toggleFavorite}
        >
          <Heart
            className={
              detail.is_favorite
                ? "h-4 w-4 fill-current text-[var(--color-accent-purple)]"
                : "h-4 w-4"
            }
          />
          {detail.is_favorite ? "Favorited" : "Favorite"}
        </Button>
        <Button
          variant="outline"
          disabled={refreshing}
          onClick={async () => {
            setRefreshing(true);
            setRefreshMessage(null);
            try {
              await refreshMetadata();
              setRefreshMessage("Metadata refreshed.");
            } catch (error) {
              setRefreshMessage(
                error instanceof Error ? error.message : "Metadata refresh failed.",
              );
            } finally {
              setRefreshing(false);
            }
          }}
        >
          <RefreshCw className="h-4 w-4" />
          {refreshing ? "Refreshing..." : "Refresh metadata"}
        </Button>
        <Button variant="outline" onClick={() => openUrl(malUrl)}>
          <ExternalLink className="h-4 w-4" />
          Open MAL
        </Button>
        <Button
          variant="outline"
          onClick={() => navigator.clipboard.writeText(malUrl)}
        >
          <Share2 className="h-4 w-4" />
          Share
        </Button>
        <Button variant="outline" onClick={() => setDialogOpen(true)}>
          <FolderPlus className="h-4 w-4" />
          Add to Collection
        </Button>
        <Button variant="outline" onClick={() => setEditDialogOpen(true)}>
          <Pencil className="h-4 w-4" />
          Edit
        </Button>
        <Button variant="outline" disabled={deleting} onClick={handleDelete}>
          <Trash2 className="h-4 w-4" />
          {deleting ? "Deleting..." : "Delete"}
        </Button>
      </div>

      {refreshMessage && (
        <p className="text-xs text-[var(--color-text-muted)]">{refreshMessage}</p>
      )}

      {anime.synopsis && (
        <div className="space-y-2">
          <SectionTitle title="Synopsis" />
          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {anime.synopsis}
          </p>
        </div>
      )}

      {(detail.genres.length > 0 || detail.studios.length > 0) && (
        <div className="flex flex-wrap gap-2">
          {detail.genres.map((g) => (
            <GenreBadge key={g} genre={g} />
          ))}
          {detail.studios.map((s) => (
            <GenreBadge key={s} genre={s} />
          ))}
        </div>
      )}

      <SeasonList members={detail.members} />
      <TrailerEmbed youtubeId={anime.trailer_youtube_id} />
      <RelatedAnimeRow relations={parseRelations(anime.raw_json)} />
      <RecommendationsRow animeId={anime.anime_id} />
      <NotesEditor initialNotes={detail.notes} onSave={saveNotes} />
      <TagInput tags={detail.tags} onChange={saveTags} />

      <AddToCollectionDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        seasonGroupId={detail.id}
      />

      <AddEditAnimeDialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        seasonGroupId={detail.id}
        onSaved={() => refresh()}
      />
    </div>
  );
}
