
"use client";

import dynamic from "next/dynamic";

import { LoaderCircle } from "lucide-react";

const DynamicUnifiedGamePlayer = dynamic(
  () => import("./UnifiedGamePlayer"),
  {
    ssr: false,

    loading: () => (
      <div
        className={
          "flex min-h-75 items-center " +
          "justify-center rounded-2xl " +
          "border border-border bg-card"
        }
      >
        <div
          className={
            "flex flex-col items-center gap-3"
          }
        >
          <LoaderCircle
            size={32}
            className={
              "animate-spin text-violet-400"
            }
          />

          <p className="text-sm text-muted-foreground">
            Loading Game Player...
          </p>
        </div>
      </div>
    ),
  }
);

interface GamePlayerLoaderProps {
  gameId: string;
  title: string;
  description: string;
}

export default function GamePlayerLoader(
  props: GamePlayerLoaderProps
) {
  return <DynamicUnifiedGamePlayer {...props} />;
}
