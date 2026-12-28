export default function LoadingSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-4"
        >
          <div className="aspect-square w-full rounded-xl bg-zinc-200" />
          <div className="mt-4 h-4 w-3/4 rounded bg-zinc-200" />
          <div className="mt-2 h-3 w-1/2 rounded bg-zinc-100" />
          <div className="mt-4 flex items-center justify-between">
            <div className="h-5 w-20 rounded bg-zinc-200" />
            <div className="h-9 w-24 rounded-full bg-zinc-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
