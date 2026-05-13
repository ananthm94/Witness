import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Profile } from "@/lib/types";

interface PartnersListProps {
  partners: Profile[];
}

export function PartnersList({ partners }: PartnersListProps) {
  if (partners.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Accountability Partners</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {partners.map((partner) => (
            <div key={partner.id} className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={partner.avatar_url ?? undefined} />
                <AvatarFallback className="text-xs">
                  {partner.username.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">@{partner.username}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
