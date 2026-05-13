import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { InviteAccept } from "@/components/witness/invite-accept";

interface PageProps {
  params: Promise<{ code: string }>;
}

export default async function InviteAcceptPage({ params }: PageProps) {
  const { code } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login`);
  }

  // Fetch the invite details
  const { data: invite } = await supabase
    .from("witness_invites")
    .select("*, commitments(title, category, duration_days, user_id, profiles(username))")
    .eq("invite_code", code)
    .single();

  if (!invite) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-xl font-semibold mb-2">Invite not found</h1>
          <p className="text-muted-foreground">This invite link may have expired or been used.</p>
        </div>
      </div>
    );
  }

  if (invite.status !== "pending") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-xl font-semibold mb-2">Invite already used</h1>
          <p className="text-muted-foreground">This invite has already been accepted.</p>
        </div>
      </div>
    );
  }

  const commitment = invite.commitments as unknown as {
    title: string;
    category: string;
    duration_days: number;
    user_id: string;
    profiles: { username: string };
  };

  if (commitment.user_id === user.id) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-xl font-semibold mb-2">Can&apos;t witness yourself</h1>
          <p className="text-muted-foreground">You can&apos;t be a witness for your own commitment.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <InviteAccept
        code={code}
        commitmentTitle={commitment.title}
        ownerUsername={commitment.profiles.username}
        durationDays={commitment.duration_days}
      />
    </div>
  );
}
