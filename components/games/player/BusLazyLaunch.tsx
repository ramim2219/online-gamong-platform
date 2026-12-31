"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { preload } from "react-dom";
import GameFullscreen from "@/components/games/shared/GameFullscreen";
import { useGameFullscreen } from "@/hooks/useGameFullscreen";

const ACTIVATED_KEY = "gaming-platform:bus-lazy-activated";
const RESTART_KEY = "bus-driving-skip-menu";

export default function BusLazyLaunch({ children }: { children: ReactNode }) {
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    try {
      // Preserve the existing in-game Restart and Main Menu reload behavior.
      if (
        sessionStorage.getItem(ACTIVATED_KEY) === "1" ||
        sessionStorage.getItem(RESTART_KEY) === "1"
      ) {
        setActivated(true);
      }
    } catch {
      // The launch button remains available when storage is disabled.
    }
  }, []);

  function activate() {
    try {
      sessionStorage.setItem(ACTIVATED_KEY, "1");
    } catch {
      // The current launch does not depend on session storage.
    }
    setActivated(true);
  }

  return activated ? (
    <>{children}</>
  ) : (
    <BusLaunchPreview onActivate={activate} />
  );
}

function BusLaunchPreview({ onActivate }: { onActivate: () => void }) {
  const { fullscreenRef, isFullscreen, exitFullscreen } = useGameFullscreen();
  preload("/games/bus-driving-3d/menu/menu_bg-step8.webp", { as: "image", fetchPriority: "high" });

  return (
    <GameFullscreen fullscreenRef={fullscreenRef} isFullscreen={isFullscreen}>
      <div
        className={`${isFullscreen ? "game-fullscreen-stage" : "game-viewport"} flex flex-col items-center justify-center gap-4 overflow-hidden bg-slate-950 p-4 text-center`}
        style={{
          backgroundImage:
            "linear-gradient(#02061755,#020617bb),url(/games/bus-driving-3d/menu/menu_bg-step8.webp)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="relative h-[clamp(72px,20vw,180px)] w-full max-w-[440px] shrink-0">
          <Image
            src="/games/bus-driving-3d/menu/logo-step8.webp"
            alt="Bus Driving Simulator 3D"
            fill
            sizes="(max-width: 640px) 85vw, 440px"
            unoptimized
            className="object-contain"
            loading="eager"
          />
        </div>
        <button
          type="button"
          className="touch-target min-w-40 rounded-xl border border-amber-300/60 bg-amber-500 px-7 py-3 text-base font-bold text-slate-950 shadow-lg transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          onClick={onActivate}
        >
          Load Game
        </button>
        <p className="max-w-sm text-xs font-medium text-white sm:text-sm">
          Load the 3D driving game when you are ready.
        </p>
        {isFullscreen && (
          <button
            type="button"
            onClick={() => void exitFullscreen()}
            className="touch-target rounded-lg border border-white/40 bg-black/55 px-4 py-2 text-sm text-white"
          >
            Exit Fullscreen
          </button>
        )}
      </div>
    </GameFullscreen>
  );
}
