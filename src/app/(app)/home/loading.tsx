import { Card, CardContent } from "@/components/ui/card";

export default function HomeLoading() {
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="h-9 flex-1 rounded-md bg-muted animate-pulse" />
        <div className="h-9 flex-1 rounded-md bg-muted animate-pulse" />
      </div>
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-muted animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
                <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
                <div className="h-3 w-1/3 rounded bg-muted animate-pulse" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
