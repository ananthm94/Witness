"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Reaction } from "@/lib/constants";

export async function toggleReaction(updateId: string, reaction: Reaction) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  // Check if reaction already exists
  const { data: existing } = await supabase
    .from("reactions")
    .select("id")
    .eq("update_id", updateId)
    .eq("user_id", user.id)
    .eq("reaction", reaction)
    .single();

  if (existing) {
    // Remove reaction
    await supabase.from("reactions").delete().eq("id", existing.id);
  } else {
    // Add reaction
    const { error } = await supabase.from("reactions").insert({
      update_id: updateId,
      user_id: user.id,
      reaction,
    });

    if (error) return { error: error.message };

    // Send notification to update owner
    const { data: update } = await supabase
      .from("commitment_updates")
      .select("user_id, commitment_id, day_number")
      .eq("id", updateId)
      .single();

    if (update && update.user_id !== user.id) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .single();

      await supabase.from("notifications").insert({
        user_id: update.user_id,
        type: "new_reaction",
        title: "New reaction",
        body: `${profile?.username ?? "Your witness"} reacted to your Day ${update.day_number} update`,
        data: { commitment_id: update.commitment_id, update_id: updateId },
      });
    }
  }

  // Revalidate the commitment page
  const { data: update } = await supabase
    .from("commitment_updates")
    .select("commitment_id")
    .eq("id", updateId)
    .single();

  if (update) {
    revalidatePath(`/commitment/${update.commitment_id}`);
  }

  return { success: true };
}
