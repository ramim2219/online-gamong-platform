import type { Metadata } from "next";

import Container from "@/components/shared/Container";

import PhaserGameLoader from "@/components/games/phaser/PhaserGameLoader";

export const metadata: Metadata = {
  title: "Phaser Engine Test",

  description:
    "Development test for Phaser and the Common Game SDK.",

  robots: {
    index: false,

    follow: false,
  },
};

export default function PhaserTestPage() {
  return (
    <Container>
      <div className="mx-auto w-full max-w-5xl space-y-6 py-6 sm:py-8">
        <div>
          <div className="mb-3 inline-flex rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-violet-400">
            Step 11 — Development Test
          </div>

          <h1 className="text-2xl font-bold sm:text-4xl">
            Phaser Engine Integration
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Test Phaser rendering, responsive
            scaling, keyboard input, touch controls,
            score persistence and the Common Game
            SDK lifecycle.
          </p>
        </div>

        <PhaserGameLoader />

        <div className="rounded-xl border border-border bg-surface p-4 text-sm text-muted">
          This is a temporary development page.
          It will be removed before production
          deployment.
        </div>
      </div>
    </Container>
  );
}