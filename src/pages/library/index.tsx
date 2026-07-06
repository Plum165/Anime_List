import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutGrid, LayoutList, Library, Download, Rows3 } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";
import { Button } from "../../components/ui/Button";
import { SearchBar } from "../../components/ui/SearchBar";
import { Dropdown, type DropdownOption } from "../../components/ui/Dropdown";
import { AnimeGrid } from "../../components/anime/AnimeGrid";
import { useAnimeList } from "../../hooks/useAnimeList";
import type { LibraryFilters, LibrarySortKey } from "../../database/types";
import type { PosterCardVariant } from "../../components/cards/PosterCard";

const SORT_OPTIONS: DropdownOption[] = [
  { value: "recently_added", label: "Recently Added" },
  { value: "alphabetical", label: "Alphabetical" },
  { value: "highest_rated", label: "Highest Rated" },
  { value: "lowest_rated", label: "Lowest Rated" },
  { value: "most_episodes", label: "Most Episodes" },
  { value: "release_year", label: "Release Year" },
  { value: "popularity", label: "Popularity" },
];

const VIEW_MODES: { mode: PosterCardVariant; icon: typeof LayoutGrid }[] = [
  { mode: "grid", icon: LayoutGrid },
  { mode: "compact", icon: Rows3 },
  { mode: "list", icon: LayoutList },
];

export default function LibraryPage() {
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState<LibrarySortKey>("recently_added");
  const [genre, setGenre] = useState("");
  const [studio, setStudio] = useState("");
  const [year, setYear] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<PosterCardVariant>("grid");

  useEffect(() => {
    const timeout = setTimeout(() => setSearchQuery(searchInput), 300);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const filters: LibraryFilters = useMemo(
    () => ({
      genre: genre || undefined,
      studio: studio || undefined,
      year: year ? Number(year) : undefined,
    }),
    [genre, studio, year],
  );

  const { cards, filterOptions, loading } = useAnimeList({
    sortBy,
    filters,
    searchQuery,
  });

  const hasAnyFilter = Boolean(genre || studio || year || searchQuery);

  return (
    <div className="flex h-full flex-col space-y-4">
      <SectionTitle
        title="Library"
        subtitle="Every anime you've imported, in one place"
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          placeholder="Search your library..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <Dropdown
          options={SORT_OPTIONS}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as LibrarySortKey)}
          className="w-44"
        />
        <Dropdown
          options={[
            { value: "", label: "All genres" },
            ...filterOptions.genres.map((g) => ({ value: g, label: g })),
          ]}
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          className="w-40"
        />
        <Dropdown
          options={[
            { value: "", label: "All studios" },
            ...filterOptions.studios.map((s) => ({ value: s, label: s })),
          ]}
          value={studio}
          onChange={(e) => setStudio(e.target.value)}
          className="w-40"
        />
        <Dropdown
          options={[
            { value: "", label: "All years" },
            ...filterOptions.years.map((y) => ({ value: String(y), label: String(y) })),
          ]}
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="w-32"
        />

        <div className="ml-auto flex items-center gap-1 rounded-lg border border-[var(--color-border)] p-1">
          {VIEW_MODES.map(({ mode, icon: Icon }) => (
            <Button
              key={mode}
              variant={viewMode === mode ? "secondary" : "ghost"}
              size="icon"
              aria-label={`${mode} view`}
              onClick={() => setViewMode(mode)}
            >
              <Icon className="h-4 w-4" />
            </Button>
          ))}
        </div>
      </div>

      {!loading && cards.length === 0 && !hasAnyFilter && (
        <EmptyState
          icon={Library}
          title="Your library is empty"
          description="Import your MyAnimeList export to populate your library with posters, scores, and metadata."
          action={
            <Button onClick={() => navigate("/import")}>
              <Download className="h-4 w-4" />
              Import List
            </Button>
          }
        />
      )}

      {!loading && cards.length === 0 && hasAnyFilter && (
        <EmptyState
          icon={Library}
          title="No matches"
          description="Try a different search term or clear a filter."
        />
      )}

      {cards.length > 0 && (
        <div className="min-h-0 flex-1">
          <AnimeGrid cards={cards} viewMode={viewMode} />
        </div>
      )}
    </div>
  );
}
