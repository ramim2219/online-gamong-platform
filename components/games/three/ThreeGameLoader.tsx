
"use client";

import dynamic from "next/dynamic";

const ThreeGameHost = dynamic(
  () => import("./ThreeGameHost"),
  {
    ssr: false,

    loading: () => (
      <div className="
        flex min-h-[300px] w-full
        flex-col items-center
        justify-center gap-4
        rounded-2xl border border-border
        bg-surface
      ">
        <div className="
          h-10 w-10 animate-spin
          rounded-full border-4
          border-primary/30
          border-t-primary
        " />

        <p className="text-sm text-muted">
          Loading 3D Game Engine...
        </p>
      </div>
    ),
  }
);

export default function ThreeGameLoader() {
  return <ThreeGameHost />;
}
