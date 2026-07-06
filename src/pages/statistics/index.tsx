import { BarChart3, CheckCircle2, Clapperboard, Star, Tv } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";
import { StatsCard } from "../../components/ui/StatsCard";
import { ScoreDistributionChart } from "../../components/charts/ScoreDistributionChart";
import { CategoryBarChart } from "../../components/charts/CategoryBarChart";
import { ReleaseYearChart } from "../../components/charts/ReleaseYearChart";
import { CompletionStatusChart } from "../../components/charts/CompletionStatusChart";
import { useStatistics } from "../../hooks/useStatistics";

function formatWatchTime(minutes: number): string {
  if (minutes === 0) return "0h";
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days}d ${hours % 24}h`;
  return `${hours}h`;
}

export default function StatisticsPage() {
  const { stats, loading } = useStatistics();

  if (!loading && stats.overview.totalAnime === 0) {
    return (
      <div className="space-y-6">
        <SectionTitle
          title="Statistics"
          subtitle="Insights about your watching habits"
        />
        <EmptyState
          icon={BarChart3}
          title="Import anime to see statistics"
          description="Once you have anime in your library, you'll see score distributions, genre breakdowns, and watch-time trends here."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Statistics"
        subtitle="Insights about your watching habits"
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatsCard icon={Tv} label="Total Anime" value={String(stats.overview.totalAnime)} />
        <StatsCard
          icon={CheckCircle2}
          label="Completed"
          value={String(stats.overview.completedCount)}
        />
        <StatsCard
          icon={Star}
          label="Avg. Your Score"
          value={
            stats.overview.averageUserScore != null
              ? stats.overview.averageUserScore.toFixed(1)
              : "—"
          }
        />
        <StatsCard
          icon={Clapperboard}
          label="Total Episodes"
          value={String(stats.overview.totalEpisodes)}
        />
        <StatsCard
          icon={BarChart3}
          label="Est. Watch Time"
          value={formatWatchTime(stats.overview.estimatedWatchMinutes)}
          caption="Estimated from completed titles"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ScoreDistributionChart data={stats.scoreDistribution} />
        <CompletionStatusChart data={stats.completionBreakdown} />
        <CategoryBarChart
          title="Top Genres"
          subtitle="Most common genres in your library"
          data={stats.genreDistribution}
          emptyMessage="Import anime with genre data to see this chart."
        />
        <CategoryBarChart
          title="Top Studios"
          subtitle="Most common studios in your library"
          data={stats.studioDistribution}
          emptyMessage="Import anime with studio data to see this chart."
        />
        <div className="lg:col-span-2">
          <ReleaseYearChart data={stats.releaseYearDistribution} />
        </div>
      </div>
    </div>
  );
}
