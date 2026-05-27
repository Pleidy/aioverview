import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function HomePageLoading() {
  return (
    <div className="container py-6 space-y-6 pb-20">
      {/* Header skeleton */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="space-y-2">
          <div className="h-8 w-72 bg-muted rounded animate-pulse" />
          <div className="h-4 w-56 bg-muted rounded animate-pulse" />
        </div>
        <div className="h-10 w-64 bg-muted rounded animate-pulse" />
      </div>

      {/* Filter skeleton */}
      <div className="space-y-3">
        <div className="flex gap-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-8 w-24 bg-muted rounded-md animate-pulse" />
          ))}
        </div>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex gap-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-8 w-20 bg-muted rounded-md animate-pulse" />
            ))}
          </div>
          <div className="h-8 w-36 bg-muted rounded-md animate-pulse" />
        </div>
      </div>

      {/* Cards skeleton */}
      <LoadingSkeleton variant="card" count={6} />
    </div>
  );
}
