import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryBadge } from "./category-badge";
import { StreakDisplay } from "./streak-display";
import { ProgressRing } from "./progress-ring";
import type { Commitment } from "@/lib/types";
import { differenceInDays, parseISO } from "date-fns";

interface CommitmentCardProps {
  commitment: Commitment;
  updatesCount: number;
}

export function CommitmentCard({ commitment, updatesCount }: CommitmentCardProps) {
  const daysElapsed = Math.min(
    differenceInDays(new Date(), parseISO(commitment.start_date)) + 1,
    commitment.duration_days
  );

  const isActive = commitment.status === "active";

  return (
    <Link href={`/commitment/${commitment.id}`}>
      <Card className={`transition-shadow hover:shadow-md ${!isActive ? "opacity-60" : ""}`}>
        <CardContent className="flex items-center gap-4 p-4">
          <ProgressRing completed={updatesCount} total={commitment.duration_days} />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{commitment.title}</h3>
            <div className="mt-1 flex items-center gap-2">
              <CategoryBadge category={commitment.category} />
              {!isActive && (
                <span className="text-xs text-muted-foreground capitalize">
                  {commitment.status}
                </span>
              )}
            </div>
            {isActive && (
              <div className="mt-2">
                <StreakDisplay
                  current={commitment.current_streak}
                  longest={commitment.longest_streak}
                />
              </div>
            )}
            {isActive && (
              <p className="mt-1 text-xs text-muted-foreground">
                Day {daysElapsed} of {commitment.duration_days}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
