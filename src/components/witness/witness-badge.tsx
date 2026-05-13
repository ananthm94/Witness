import { Eye } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { WitnessWithProfile } from "@/lib/types";

interface WitnessBadgeProps {
  witness: WitnessWithProfile;
}

export function WitnessBadge({ witness }: WitnessBadgeProps) {
  const profile = witness.profiles;
  return (
    <div className="flex items-center gap-2">
      <Eye className="h-4 w-4 text-muted-foreground" />
      <span className="text-sm text-muted-foreground">Witnessed by</span>
      <Avatar className="h-6 w-6">
        <AvatarImage src={profile.avatar_url ?? undefined} />
        <AvatarFallback className="text-xs">
          {profile.username.slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <span className="text-sm font-medium">{profile.username}</span>
    </div>
  );
}
