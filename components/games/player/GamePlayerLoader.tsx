
"use client";

import dynamic from "next/dynamic";
import { preload } from "react-dom";
import BusLazyLaunch from "./BusLazyLaunch";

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
  if (props.gameId === "game-001" || props.gameId === "snake") {
    preload("/games/snake/backgrounds/menu-background-step8.webp", { as: "image", fetchPriority: "high" });
  } else if (props.gameId === "game-007" || props.gameId === "color-sort-puzzle") {
    preload("/games/color-sort-puzzle/images/backgrounds/menu-background.webp", { as: "image", fetchPriority: "high" });
  }
  if (props.gameId === "game-008" || props.gameId === "bus-driving-3d") {
    return (
      <BusLazyLaunch key={props.gameId}>
        <DynamicUnifiedGamePlayer {...props} />
      </BusLazyLaunch>
    );
  }
  return <DynamicUnifiedGamePlayer {...props} />;
}
