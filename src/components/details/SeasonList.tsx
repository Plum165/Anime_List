import { SectionTitle } from "../ui/SectionTitle";
import { Card } from "../ui/Card";
import type { SeasonMemberDetail } from "../../database/types";

interface SeasonListProps {
  members: SeasonMemberDetail[];
}

export function SeasonList({ members }: SeasonListProps) {
  if (members.length <= 1) return null;

  return (
    <div className="space-y-3">
      <SectionTitle title="Seasons" subtitle={`${members.length} entries in this franchise`} />
      <div className="space-y-2">
        {members.map((member, index) => {
          const title = member.title_english || member.title;
          return (
            <Card key={member.anime_id} className="flex items-center gap-4 p-3">
              <div className="h-16 w-12 shrink-0 overflow-hidden rounded bg-[var(--color-bg-overlay)]">
                {member.poster_url && (
                  <img
                    src={member.poster_url}
                    alt={title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-[var(--color-text-muted)]">
                  Season {index + 1}
                  {member.relation_to_previous ? ` — ${member.relation_to_previous}` : ""}
                </p>
                <p className="truncate font-medium text-[var(--color-text-primary)]">
                  {title}
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {member.episodes ? `${member.episodes} episodes` : member.type}
                  {member.year ? ` — ${member.year}` : ""}
                </p>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
