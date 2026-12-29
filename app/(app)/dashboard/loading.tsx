export default function Loading() {
  return (
    <div role="status" aria-label="Loading your interviews" className="animate-pulse">
      <div className="mb-8 h-9 w-48 rounded-lg bg-raised" />
      <div className="mb-10 h-56 rounded-2xl bg-surface" />
      <div className="space-y-3">
        {[0, 1, 2].map((row) => (
          <div key={row} className="h-28 rounded-2xl bg-surface" />
        ))}
      </div>
    </div>
  );
}
