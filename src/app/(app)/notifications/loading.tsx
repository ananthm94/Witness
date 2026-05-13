export default function NotificationsLoading() {
  return (
    <div className="space-y-4">
      <div className="h-6 w-32 rounded bg-muted animate-pulse" />
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="rounded-lg border p-3 space-y-2">
          <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
          <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
        </div>
      ))}
    </div>
  );
}
