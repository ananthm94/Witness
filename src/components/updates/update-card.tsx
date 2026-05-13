import { formatDistanceToNow, parseISO } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { ReactionBar } from "./reaction-bar";
import type { CommitmentUpdateWithReactions } from "@/lib/types";

interface UpdateCardProps {
  update: CommitmentUpdateWithReactions;
  isWitness: boolean;
  currentUserId: string;
}

export function UpdateCard({ update, isWitness, currentUserId }: UpdateCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Day {update.day_number}</span>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(parseISO(update.created_at), { addSuffix: true })}
          </span>
        </div>
        <p className="text-sm leading-relaxed">{update.content}</p>
        <div className="mt-3">
          <ReactionBar
            updateId={update.id}
            reactions={update.reactions}
            isWitness={isWitness}
            currentUserId={currentUserId}
          />
        </div>
      </CardContent>
    </Card>
  );
}
