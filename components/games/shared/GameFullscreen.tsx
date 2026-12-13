"use client";

import type {
  ReactNode,
  RefObject,
} from "react";

interface GameFullscreenProps {
  children: ReactNode;

  isFullscreen: boolean;

  fullscreenRef:
    RefObject<HTMLDivElement | null>;
}

export default function GameFullscreen({
  children,
  isFullscreen,
  fullscreenRef,
}: GameFullscreenProps) {
  return (
    <div
      ref={fullscreenRef}
      className={
        isFullscreen
          ? "game-fullscreen-mode"
          : `
            relative
            w-full
            min-w-0
            overflow-hidden
            rounded-2xl
            border
            border-border
            bg-background
          `
      }
    >
      {children}
    </div>
  );
}