import { UpdateCard } from "./update-card";
import type { CommitmentUpdateWithReactions } from "@/lib/types";

interface UpdateTimelineProps {
  updates: CommitmentUpdateWithReactions[];
  isWitness: boolean;
  currentUserId: string;
}

export function UpdateTimeline({ updates, isWitness, currentUserId }: UpdateTimelineProps) {
  if (updates.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p className="text-sm">No updates yet. Post your first one!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground">Updates</h3>
      {updates.map((update) => (
        <UpdateCard
          key={update.id}
          update={update}
          isWitness={isWitness}
          currentUserId={currentUserId}
        />
      ))}
    </div>
  );
}
