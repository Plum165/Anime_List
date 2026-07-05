import { BarChart3 } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";

export default function StatisticsPage() {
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
