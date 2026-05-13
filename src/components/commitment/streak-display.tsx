import { Flame } from "lucide-react";

interface StreakDisplayProps {
  current: number;
  longest: number;
}

export function StreakDisplay({ current, longest }: StreakDisplayProps) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="flex items-center gap-1">
        <Flame className="h-4 w-4 text-orange-500" />
        <span className="font-semibold">{current}</span>
        <span className="text-muted-foreground">streak</span>
      </div>
      <span className="text-muted-foreground">|</span>
      <div className="text-muted-foreground">
        Best: <span className="font-semibold text-foreground">{longest}</span>
      </div>
    </div>
  );
}
