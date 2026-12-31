"use client";
import dynamic from "next/dynamic";
import { preload } from "react-dom";
const NumberTiles = dynamic(() => import("@/games/number-tiles/NumberTiles"), {ssr:false,loading:()=> <p className="p-6 text-center">Loading Number Tiles…</p>});
export default function NumberTilesLoader() {
  preload("/games/number-tiles/backgrounds/game-background.jpg", { as: "image", fetchPriority: "high" });
  return <NumberTiles />;
}
