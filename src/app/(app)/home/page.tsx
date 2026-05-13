import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CommitmentCard } from "@/components/commitment/commitment-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Commitment } from "@/lib/types";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Fetch user's own commitments
  const { data: commitments } = await supabase
    .from("commitments")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // Fetch commitments the user is witnessing
  const { data: witnessing } = await supabase
    .from("witnesses")
    .select("commitment_id, commitments(*)")
    .eq("witness_user_id", user.id);

  const witnessedCommitments = (witnessing ?? [])
    .map((w) => w.commitments as unknown as Commitment)
    .filter(Boolean);

  // Fetch update counts for all commitments
  const allCommitmentIds = [
    ...(commitments ?? []).map((c) => c.id),
    ...witnessedCommitments.map((c) => c.id),
  ];

  const updateCounts: Record<string, number> = {};
  if (allCommitmentIds.length > 0) {
    const { data: updates } = await supabase
      .from("commitment_updates")
      .select("commitment_id")
      .in("commitment_id", allCommitmentIds);
    for (const u of updates ?? []) {
      updateCounts[u.commitment_id] = (updateCounts[u.commitment_id] ?? 0) + 1;
    }
  }

  const myActive = (commitments ?? []).filter((c) => c.status === "active") as Commitment[];
  const myPast = (commitments ?? []).filter((c) => c.status !== "active") as Commitment[];

  const isEmpty = myActive.length === 0 && myPast.length === 0 && witnessedCommitments.length === 0;

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-4xl mb-4">🎯</div>
        <h2 className="text-xl font-semibold mb-2">No commitments yet</h2>
        <p className="text-muted-foreground mb-6">
          Start your first commitment and invite a friend to witness your journey.
        </p>
        <Link href="/commitment/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Commitment
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Tabs defaultValue="mine">
        <TabsList className="w-full">
          <TabsTrigger value="mine" className="flex-1">
            My Commitments
          </TabsTrigger>
          <TabsTrigger value="witnessing" className="flex-1">
            Witnessing ({witnessedCommitments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mine" className="space-y-3 mt-4">
          {myActive.length > 0 && (
            <>
              <h3 className="text-sm font-medium text-muted-foreground">Active</h3>
              {myActive.map((c) => (
                <CommitmentCard
                  key={c.id}
                  commitment={c}
                  updatesCount={updateCounts[c.id] ?? 0}
                />
              ))}
            </>
          )}
          {myPast.length > 0 && (
            <>
              <h3 className="text-sm font-medium text-muted-foreground mt-6">Past</h3>
              {myPast.map((c) => (
                <CommitmentCard
                  key={c.id}
                  commitment={c}
                  updatesCount={updateCounts[c.id] ?? 0}
                />
              ))}
            </>
          )}
        </TabsContent>

        <TabsContent value="witnessing" className="space-y-3 mt-4">
          {witnessedCommitments.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              You&apos;re not witnessing any commitments yet.
            </p>
          ) : (
            witnessedCommitments.map((c) => (
              <CommitmentCard
                key={c.id}
                commitment={c}
                updatesCount={updateCounts[c.id] ?? 0}
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
