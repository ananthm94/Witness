"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { acceptInvite } from "@/actions/witnesses";

interface InviteAcceptProps {
  code: string;
  commitmentTitle: string;
  ownerUsername: string;
  durationDays: number;
}

export function InviteAccept({
  code,
  commitmentTitle,
  ownerUsername,
  durationDays,
}: InviteAcceptProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const handleAccept = () => {
    startTransition(async () => {
      setError("");
      const result = await acceptInvite(code);
      if (result.error) {
        setError(result.error);
      } else if (result.commitmentId) {
        router.push(`/commitment/${result.commitmentId}`);
      }
    });
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <Eye className="h-6 w-6 text-primary" />
        </div>
        <CardTitle>Witness Invitation</CardTitle>
        <CardDescription>
          <strong>{ownerUsername}</strong> wants you to witness their commitment
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg bg-muted p-4 text-center">
          <p className="font-semibold">&ldquo;{commitmentTitle}&rdquo;</p>
          <p className="text-sm text-muted-foreground mt-1">{durationDays} days</p>
        </div>

        {error && <p className="text-sm text-destructive text-center">{error}</p>}

        <Button onClick={handleAccept} disabled={isPending} className="w-full">
          {isPending ? "Accepting..." : "Accept & Become Witness"}
        </Button>
      </CardContent>
    </Card>
  );
}
