import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CategoryBadge } from "@/components/commitment/category-badge";
import { StreakDisplay } from "@/components/commitment/streak-display";
import { ProgressRing } from "@/components/commitment/progress-ring";
import { UpdateForm } from "@/components/updates/update-form";
import { UpdateTimeline } from "@/components/updates/update-timeline";
import { WitnessBadge } from "@/components/witness/witness-badge";
import { InviteDialog } from "@/components/witness/invite-dialog";
import { InviteAcceptBanner } from "@/components/witness/invite-accept-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { differenceInDays, parseISO, format } from "date-fns";
import type { Commitment, CommitmentUpdateWithReactions, WitnessWithProfile } from "@/lib/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CommitmentDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: commitment } = await supabase
    .from("commitments")
    .select("*")
    .eq("id", id)
    .single();

  if (!commitment) notFound();

  const typedCommitment = commitment as Commitment;
  const isOwner = typedCommitment.user_id === user.id;

  // Fetch updates with reactions
  const { data: updates } = await supabase
    .from("commitment_updates")
    .select("*, reactions(*)")
    .eq("commitment_id", id)
    .order("day_number", { ascending: false });

  // Fetch witness
  const { data: witness } = await supabase
    .from("witnesses")
    .select("*, profiles(*)")
    .eq("commitment_id", id)
    .single();

  const isWitness = witness?.witness_user_id === user.id;

  // Check if current user has a pending invite for this commitment
  const { data: pendingInvite } = !isOwner
    ? await supabase
        .from("witness_invites")
        .select("invite_code")
        .eq("commitment_id", id)
        .eq("invitee_id", user.id)
        .eq("status", "pending")
        .single()
    : { data: null };

  // Fetch owner profile for the invite banner
  let ownerUsername = "Someone";
  if (pendingInvite) {
    const { data: ownerProfile } = await supabase
      .from("profiles")
      .select("username")
      .eq("id", typedCommitment.user_id)
      .single();
    if (ownerProfile) ownerUsername = ownerProfile.username;
  }

  const daysElapsed = Math.min(
    differenceInDays(new Date(), parseISO(typedCommitment.start_date)) + 1,
    typedCommitment.duration_days
  );

  const todayDayNumber = differenceInDays(new Date(), parseISO(typedCommitment.start_date)) + 1;
  const hasUpdatedToday = (updates ?? []).some((u) => u.day_number === todayDayNumber);
  const canUpdate =
    isOwner &&
    typedCommitment.status === "active" &&
    !hasUpdatedToday &&
    todayDayNumber <= typedCommitment.duration_days;

  return (
    <div className="space-y-4">
      {/* Pending invite banner */}
      {pendingInvite && (
        <InviteAcceptBanner
          inviteCode={pendingInvite.invite_code}
          ownerUsername={ownerUsername}
        />
      )}

      {/* Header card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-xl">{typedCommitment.title}</CardTitle>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <CategoryBadge category={typedCommitment.category} />
                {typedCommitment.status !== "active" && (
                  <span className="text-xs text-muted-foreground capitalize px-2 py-0.5 rounded bg-muted">
                    {typedCommitment.status}
                  </span>
                )}
              </div>
            </div>
            <ProgressRing
              completed={(updates ?? []).length}
              total={typedCommitment.duration_days}
              size={56}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <StreakDisplay
            current={typedCommitment.current_streak}
            longest={typedCommitment.longest_streak}
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>
              Day {daysElapsed} of {typedCommitment.duration_days}
            </span>
            <span>
              {format(parseISO(typedCommitment.start_date), "MMM d")} &ndash;{" "}
              {format(parseISO(typedCommitment.end_date), "MMM d")}
            </span>
          </div>

          {/* Witness section */}
          <div className="pt-2 border-t">
            {witness ? (
              <WitnessBadge witness={witness as unknown as WitnessWithProfile} />
            ) : isOwner ? (
              <InviteDialog commitmentId={id} />
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* Update form */}
      {canUpdate && (
        <UpdateForm commitmentId={id} dayNumber={todayDayNumber} />
      )}

      {/* Timeline */}
      <UpdateTimeline
        updates={(updates ?? []) as CommitmentUpdateWithReactions[]}
        isWitness={isWitness}
        currentUserId={user.id}
      />
    </div>
  );
}
