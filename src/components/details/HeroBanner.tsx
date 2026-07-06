import { RatingBadge } from "../ui/RatingBadge";

interface HeroBannerProps {
  title: string;
  posterUrl: string | null;
  year: number | null;
  malScore: number | null;
  userScore: number | null;
}

export function HeroBanner({ title, posterUrl, year, malScore, userScore }: HeroBannerProps) {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-xl bg-[var(--color-bg-overlay)]">
      {posterUrl && (
        <img
          src={posterUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full scale-110 object-cover blur-lg opacity-40"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-bg-base)] via-[var(--color-bg-base)]/40 to-transparent" />

      <div className="relative flex h-full items-end gap-5 p-6">
        <div className="h-40 w-28 shrink-0 overflow-hidden rounded-lg shadow-xl">
          {posterUrl && (
            <img src={posterUrl} alt={title} className="h-full w-full object-cover" />
          )}
        </div>
        <div className="space-y-2 pb-1">
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">{title}</h1>
          <div className="flex items-center gap-2">
            {userScore != null && <RatingBadge score={userScore} variant="user" />}
            {malScore != null && <RatingBadge score={malScore} variant="mal" />}
            {year && (
              <span className="text-sm text-[var(--color-text-muted)]">{year}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
