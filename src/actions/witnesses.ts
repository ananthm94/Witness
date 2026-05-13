"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import crypto from "crypto";

export async function createInviteLink(commitmentId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  // Verify ownership
  const { data: commitment } = await supabase
    .from("commitments")
    .select("id")
    .eq("id", commitmentId)
    .eq("user_id", user.id)
    .single();

  if (!commitment) return { error: "Commitment not found" };

  // Check if already has a witness
  const { data: existing } = await supabase
    .from("witnesses")
    .select("id")
    .eq("commitment_id", commitmentId)
    .single();

  if (existing) return { error: "This commitment already has a witness" };

  // Expire old pending invites for this commitment
  await supabase
    .from("witness_invites")
    .update({ status: "expired" })
    .eq("commitment_id", commitmentId)
    .eq("status", "pending");

  const inviteCode = crypto.randomBytes(8).toString("hex");

  const { data: invite, error } = await supabase
    .from("witness_invites")
    .insert({
      commitment_id: commitmentId,
      inviter_id: user.id,
      invite_code: inviteCode,
    })
    .select("invite_code")
    .single();

  if (error) return { error: error.message };

  return { code: invite.invite_code };
}

export async function inviteByUsername(commitmentId: string, username: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  // Look up target user
  const { data: target } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .single();

  if (!target) return { error: "User not found" };
  if (target.id === user.id) return { error: "You can't invite yourself" };

  // Check if already has a witness
  const { data: existingWitness } = await supabase
    .from("witnesses")
    .select("id")
    .eq("commitment_id", commitmentId)
    .single();

  if (existingWitness) return { error: "This commitment already has a witness" };

  // Create invite with invitee
  const inviteCode = crypto.randomBytes(8).toString("hex");

  const { error: inviteError } = await supabase.from("witness_invites").insert({
    commitment_id: commitmentId,
    inviter_id: user.id,
    invitee_id: target.id,
    invite_code: inviteCode,
    status: "pending",
  });

  if (inviteError) return { error: inviteError.message };

  // Send notification
  const { data: commitment } = await supabase
    .from("commitments")
    .select("title")
    .eq("id", commitmentId)
    .single();

  await supabase.from("notifications").insert({
    user_id: target.id,
    type: "witness_invite",
    title: "Witness invitation",
    body: `You've been invited to witness "${commitment?.title}"`,
    data: { commitment_id: commitmentId, invite_code: inviteCode },
  });

  revalidatePath(`/commitment/${commitmentId}`);
  return { success: true };
}

export async function acceptInvite(inviteCode: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated", redirect: `/login?next=/invite/${inviteCode}` };

  // Find the invite
  const { data: invite } = await supabase
    .from("witness_invites")
    .select("*, commitments(title, user_id)")
    .eq("invite_code", inviteCode)
    .eq("status", "pending")
    .single();

  if (!invite) return { error: "Invite not found or already used" };

  // Can't witness your own commitment
  const commitment = invite.commitments as unknown as { title: string; user_id: string };
  if (commitment.user_id === user.id) {
    return { error: "You can't witness your own commitment" };
  }

  // Check if commitment already has a witness
  const { data: existingWitness } = await supabase
    .from("witnesses")
    .select("id")
    .eq("commitment_id", invite.commitment_id)
    .single();

  if (existingWitness) return { error: "This commitment already has a witness" };

  // Create witness relationship
  const { error: witnessError } = await supabase.from("witnesses").insert({
    commitment_id: invite.commitment_id,
    witness_user_id: user.id,
  });

  if (witnessError) return { error: witnessError.message };

  // Update invite status
  await supabase
    .from("witness_invites")
    .update({ status: "accepted", invitee_id: user.id })
    .eq("id", invite.id);

  // Notify the commitment owner
  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .single();

  await supabase.from("notifications").insert({
    user_id: commitment.user_id,
    type: "witness_accepted",
    title: "Witness accepted!",
    body: `${profile?.username ?? "Someone"} is now witnessing "${commitment.title}"`,
    data: { commitment_id: invite.commitment_id },
  });

  revalidatePath(`/commitment/${invite.commitment_id}`);
  revalidatePath("/home");

  return { success: true, commitmentId: invite.commitment_id };
}
