"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { commitmentSchema } from "@/lib/validators";

export type CommitmentState = {
  error?: string;
};

export async function createCommitment(
  _prev: CommitmentState,
  formData: FormData
): Promise<CommitmentState> {
  const raw = {
    title: formData.get("title") as string,
    category: formData.get("category") as string,
    duration_days: Number(formData.get("duration_days")),
  };

  const parsed = commitmentSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + parsed.data.duration_days - 1);

  const { data, error } = await supabase
    .from("commitments")
    .insert({
      user_id: user.id,
      title: parsed.data.title,
      category: parsed.data.category,
      duration_days: parsed.data.duration_days,
      start_date: startDate.toISOString().split("T")[0],
      end_date: endDate.toISOString().split("T")[0],
    })
    .select("id")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/home");
  redirect(`/commitment/${data.id}`);
}

export async function abandonCommitment(commitmentId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("commitments")
    .update({ status: "abandoned" })
    .eq("id", commitmentId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/home");
  revalidatePath(`/commitment/${commitmentId}`);
}
