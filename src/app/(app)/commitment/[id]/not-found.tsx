import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CommitmentNotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h2 className="text-xl font-semibold mb-2">Commitment not found</h2>
      <p className="text-muted-foreground mb-6">
        This commitment doesn&apos;t exist or you don&apos;t have access to it.
      </p>
      <Link href="/home">
        <Button>Go Home</Button>
      </Link>
    </div>
  );
}
