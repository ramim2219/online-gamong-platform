
export default function GameExplorerSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading games"
      className="space-y-6"
    >
      <div className="animate-pulse space-y-5 rounded-2xl border border-border bg-surface p-5">
        <div className="h-13 rounded-xl bg-card" />

        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 3 }).map(
            (_, index) => (
              <div
                key={index}
                className="h-10 w-28 rounded-xl bg-card"
              />
            )
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map(
            (_, index) => (
              <div
                key={index}
                className="space-y-2"
              >
                <div className="h-3 w-20 rounded bg-card" />

                <div className="h-11 rounded-xl bg-card" />
              </div>
            )
          )}
        </div>
      </div>

      <div className="grid animate-pulse grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {Array.from({ length: 5 }).map(
          (_, index) => (
            <div
              key={index}
              className="space-y-3 rounded-2xl border border-border bg-surface p-3"
            >
              <div className="aspect-video rounded-xl bg-card" />

              <div className="h-4 w-3/4 rounded bg-card" />

              <div className="h-3 w-full rounded bg-card" />

              <div className="h-3 w-1/2 rounded bg-card" />
            </div>
          )
        )}
      </div>

      <span className="sr-only">
        Loading game discovery system...
      </span>
    </div>
  );
}
