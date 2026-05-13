import { Card, CardContent } from "@/components/ui/card";

interface ProfileStatsProps {
  totalCommitments: number;
  completedCommitments: number;
  longestStreak: number;
  totalUpdates: number;
}

export function ProfileStats({
  totalCommitments,
  completedCommitments,
  longestStreak,
  totalUpdates,
}: ProfileStatsProps) {
  const stats = [
    { label: "Commitments", value: totalCommitments },
    { label: "Completed", value: completedCommitments },
    { label: "Best Streak", value: longestStreak },
    { label: "Updates", value: totalUpdates },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
