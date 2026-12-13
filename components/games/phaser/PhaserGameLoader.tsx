"use client";

import dynamic from "next/dynamic";

const PhaserGameHost = dynamic(
  () => import("./PhaserGameHost"),
  {
    ssr: false,

    loading: () => (
      <div
        role="status"
        className="flex aspect-video w-full flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-surface"
      >
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />

        <p className="text-sm text-muted">
          Loading Game Engine...
        </p>
      </div>
    ),
  }
);

export default function PhaserGameLoader() {
  return <PhaserGameHost />;
}