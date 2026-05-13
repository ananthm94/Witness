"use client";

import { useOptimistic, useTransition } from "react";
import { toggleReaction } from "@/actions/reactions";
import { REACTIONS, REACTION_EMOJI, type Reaction } from "@/lib/constants";
import type { ReactionRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ReactionBarProps {
  updateId: string;
  reactions: ReactionRecord[];
  isWitness: boolean;
  currentUserId: string;
}

export function ReactionBar({
  updateId,
  reactions,
  isWitness,
  currentUserId,
}: ReactionBarProps) {
  const [isPending, startTransition] = useTransition();
  const [optimisticReactions, addOptimistic] = useOptimistic(
    reactions,
    (state: ReactionRecord[], action: { type: "toggle"; reaction: Reaction }) => {
      const existing = state.find(
        (r) => r.user_id === currentUserId && r.reaction === action.reaction
      );
      if (existing) {
        return state.filter((r) => r.id !== existing.id);
      }
      return [
        ...state,
        {
          id: `optimistic-${Date.now()}`,
          update_id: updateId,
          user_id: currentUserId,
          reaction: action.reaction,
          created_at: new Date().toISOString(),
        },
      ];
    }
  );

  const handleReaction = (reaction: Reaction) => {
    addOptimistic({ type: "toggle", reaction });
    startTransition(async () => {
      await toggleReaction(updateId, reaction);
    });
  };

  // Count reactions by type
  const counts: Record<string, number> = {};
  const userReacted: Record<string, boolean> = {};
  for (const r of optimisticReactions) {
    counts[r.reaction] = (counts[r.reaction] ?? 0) + 1;
    if (r.user_id === currentUserId) {
      userReacted[r.reaction] = true;
    }
  }

  return (
    <div className="flex gap-1.5 flex-wrap">
      {REACTIONS.map((reaction) => {
        const count = counts[reaction] ?? 0;
        const active = userReacted[reaction] ?? false;

        // Show the button if witness, or if there are existing reactions
        if (!isWitness && count === 0) return null;

        return (
          <button
            key={reaction}
            onClick={() => isWitness && handleReaction(reaction)}
            disabled={!isWitness || isPending}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs transition-colors",
              active
                ? "bg-primary/10 border border-primary/30"
                : "bg-muted border border-transparent hover:border-muted-foreground/20",
              !isWitness && "cursor-default"
            )}
          >
            <span>{REACTION_EMOJI[reaction]}</span>
            {count > 0 && <span className="font-medium">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}
