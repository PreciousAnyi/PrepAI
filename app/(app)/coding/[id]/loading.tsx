export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto animate-pulse">
      <div className="h-9 w-64 max-w-full rounded-lg bg-raised" />
      <div className="mt-6 h-96 rounded-2xl bg-surface" />
    </div>
  );
}
