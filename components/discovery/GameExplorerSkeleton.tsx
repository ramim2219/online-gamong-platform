
export default function GameExplorerSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading games"
      className="w-full min-w-0 space-y-5"
    >
      {/* Results heading skeleton */}
      <div
        aria-hidden="true"
        className="h-5 w-28 animate-pulse rounded-md bg-card"
      />

      {/* Game cards skeleton */}
      <div
        aria-hidden="true"
        className="
          grid
          animate-pulse
          grid-cols-1
          gap-4
          min-[420px]:grid-cols-2
          lg:grid-cols-3
          2xl:grid-cols-5
        "
      >
        {Array.from({ length: 5 }).map(
          (_, index) => (
            <div
              key={index}
              className="
                space-y-3
                rounded-2xl
                border border-border
                bg-surface
                p-3
              "
            >
              {/* Game thumbnail */}
              <div className="aspect-video rounded-xl bg-card" />

              {/* Game title */}
              <div className="h-4 w-3/4 rounded bg-card" />

              {/* Game description */}
              <div className="h-3 w-full rounded bg-card" />

              <div className="h-3 w-1/2 rounded bg-card" />
            </div>
          )
        )}
      </div>

      <span className="sr-only">
        Loading games...
      </span>
    </div>
  );
}
