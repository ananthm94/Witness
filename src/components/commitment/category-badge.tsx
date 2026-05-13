import { Badge } from "@/components/ui/badge";
import { CATEGORY_EMOJI, CATEGORY_LABELS, type Category } from "@/lib/constants";

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <Badge variant="secondary" className="text-xs">
      {CATEGORY_EMOJI[category]} {CATEGORY_LABELS[category]}
    </Badge>
  );
}
