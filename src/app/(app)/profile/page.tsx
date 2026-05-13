import { createClient } from "@/lib/supabase/server";
import { ProfileHeader } from "@/components/profile/profile-header";
import { ProfileStats } from "@/components/profile/profile-stats";
import { PartnersList } from "@/components/profile/partners-list";
import { LogoutButton } from "@/components/profile/logout-button";
import { Separator } from "@/components/ui/separator";
import type { Profile } from "@/lib/types";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) return null;

  // Stats
  const { data: commitments } = await supabase
    .from("commitments")
    .select("id, status, longest_streak")
    .eq("user_id", user.id);

  const totalCommitments = commitments?.length ?? 0;
  const completedCommitments = commitments?.filter((c) => c.status === "completed").length ?? 0;
  const longestStreak = Math.max(0, ...(commitments ?? []).map((c) => c.longest_streak));

  const { count: totalUpdates } = await supabase
    .from("commitment_updates")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  // Partners: people who witness my commitments or whose commitments I witness
  const { data: myWitnesses } = await supabase
    .from("witnesses")
    .select("profiles(*)")
    .in(
      "commitment_id",
      (commitments ?? []).map((c) => c.id)
    );

  const { data: witnessing } = await supabase
    .from("witnesses")
    .select("commitments(profiles(*))")
    .eq("witness_user_id", user.id);

  const partnerMap = new Map<string, Profile>();
  for (const w of myWitnesses ?? []) {
    const p = w.profiles as unknown as Profile;
    if (p && p.id !== user.id) partnerMap.set(p.id, p);
  }
  for (const w of witnessing ?? []) {
    const c = w.commitments as unknown as { profiles: Profile };
    if (c?.profiles && c.profiles.id !== user.id) partnerMap.set(c.profiles.id, c.profiles);
  }
  const partners = Array.from(partnerMap.values());

  return (
    <div className="space-y-6">
      <ProfileHeader profile={profile as Profile} />

      <ProfileStats
        totalCommitments={totalCommitments}
        completedCommitments={completedCommitments}
        longestStreak={longestStreak}
        totalUpdates={totalUpdates ?? 0}
      />

      <PartnersList partners={partners} />

      <Separator />

      <LogoutButton />
    </div>
  );
}
