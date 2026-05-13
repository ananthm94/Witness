"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { acceptInvite } from "@/actions/witnesses";

interface InviteAcceptBannerProps {
  inviteCode: string;
  ownerUsername: string;
}

export function InviteAcceptBanner({ inviteCode, ownerUsername }: InviteAcceptBannerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const handleAccept = () => {
    startTransition(async () => {
      setError("");
      const result = await acceptInvite(inviteCode);
      if (result.error) {
        setError(result.error);
      } else {
        router.refresh();
      }
    });
  };

  return (
    <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <Eye className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">
            {ownerUsername} invited you to witness this commitment
          </p>
          {error && <p className="text-xs text-destructive mt-1">{error}</p>}
        </div>
        <Button size="sm" onClick={handleAccept} disabled={isPending}>
          {isPending ? "Accepting..." : "Accept"}
        </Button>
      </div>
    </div>
  );
}
