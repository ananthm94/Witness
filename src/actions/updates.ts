"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { updateSchema } from "@/lib/validators";

export type UpdateState = {
  error?: string;
  success?: boolean;
};

export async function createUpdate(
  _prev: UpdateState,
  formData: FormData
): Promise<UpdateState> {
  const content = formData.get("content") as string;
  const commitmentId = formData.get("commitment_id") as string;
  const dayNumber = Number(formData.get("day_number"));

  const parsed = updateSchema.safeParse({ content });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  // Verify commitment ownership and status
  const { data: commitment } = await supabase
    .from("commitments")
    .select("*")
    .eq("id", commitmentId)
    .eq("user_id", user.id)
    .eq("status", "active")
    .single();

  if (!commitment) return { error: "Commitment not found or not active" };

  // Check for duplicate day
  const { data: existing } = await supabase
    .from("commitment_updates")
    .select("id")
    .eq("commitment_id", commitmentId)
    .eq("day_number", dayNumber)
    .single();

  if (existing) return { error: "Already logged today" };

  // Insert the update
  const { error: insertError } = await supabase.from("commitment_updates").insert({
    commitment_id: commitmentId,
    user_id: user.id,
    content: parsed.data.content,
    day_number: dayNumber,
  });

  if (insertError) return { error: insertError.message };

  // Compute streak
  const { data: allUpdates } = await supabase
    .from("commitment_updates")
    .select("day_number")
    .eq("commitment_id", commitmentId)
    .order("day_number", { ascending: false });

  const dayNumbers = (allUpdates ?? []).map((u) => u.day_number).sort((a, b) => b - a);
  let currentStreak = 0;
  for (let i = 0; i < dayNumbers.length; i++) {
    if (dayNumbers[i] === dayNumber - i) {
      currentStreak++;
    } else {
      break;
    }
  }

  const longestStreak = Math.max(commitment.longest_streak, currentStreak);

  // Check if commitment should be completed
  const totalUpdates = dayNumbers.length;
  const newStatus =
    totalUpdates >= commitment.duration_days ? "completed" : "active";

  await supabase
    .from("commitments")
    .update({
      current_streak: currentStreak,
      longest_streak: longestStreak,
      status: newStatus,
    })
    .eq("id", commitmentId);

  // Send notification to witness if exists
  const { data: witness } = await supabase
    .from("witnesses")
    .select("witness_user_id")
    .eq("commitment_id", commitmentId)
    .single();

  if (witness) {
    await supabase.from("notifications").insert({
      user_id: witness.witness_user_id,
      type: "new_update",
      title: "New update posted",
      body: `Day ${dayNumber}: "${parsed.data.content.slice(0, 100)}"`,
      data: { commitment_id: commitmentId, day_number: dayNumber },
    });
  }

  // Notify on completion
  if (newStatus === "completed" && witness) {
    await supabase.from("notifications").insert({
      user_id: witness.witness_user_id,
      type: "commitment_completed",
      title: "Commitment completed!",
      body: `"${commitment.title}" has been completed!`,
      data: { commitment_id: commitmentId },
    });
  }

  // Streak milestone notifications
  if (currentStreak > 0 && currentStreak % 3 === 0 && witness) {
    await supabase.from("notifications").insert({
      user_id: witness.witness_user_id,
      type: "streak_milestone",
      title: `${currentStreak}-day streak!`,
      body: `They're on a ${currentStreak}-day streak for "${commitment.title}"`,
      data: { commitment_id: commitmentId, streak: currentStreak },
    });
  }

  revalidatePath(`/commitment/${commitmentId}`);
  revalidatePath("/home");

  return { success: true };
}
