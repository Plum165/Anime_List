import { SectionTitle } from "../ui/SectionTitle";

interface TrailerEmbedProps {
  youtubeId: string | null;
}

export function TrailerEmbed({ youtubeId }: TrailerEmbedProps) {
  if (!youtubeId) return null;

  return (
    <div className="space-y-3">
      <SectionTitle title="Trailer" />
      <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
        <iframe
          src={`https://www.youtube.com/embed/${youtubeId}`}
          title="Trailer"
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}
