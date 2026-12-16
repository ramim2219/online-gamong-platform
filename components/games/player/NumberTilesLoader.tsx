"use client";
import dynamic from "next/dynamic";
const NumberTiles = dynamic(() => import("@/games/number-tiles/NumberTiles"), {ssr:false,loading:()=> <p className="p-6 text-center">Loading Number Tiles…</p>});
export default function NumberTilesLoader(){return <NumberTiles/>;}
