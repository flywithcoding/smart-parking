export function FeaturedGaragesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-md"
        >
          <div className="h-[200px] animate-pulse bg-neutral-200" />
          <div className="space-y-3 p-4">
            <div className="flex justify-between gap-2">
              <div className="h-6 flex-1 animate-pulse rounded-md bg-neutral-200" />
              <div className="h-6 w-16 animate-pulse rounded-md bg-neutral-200" />
            </div>
            <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-100" />
            <div className="h-10 animate-pulse rounded-lg bg-neutral-100" />
            <div className="h-11 animate-pulse rounded-xl bg-neutral-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
