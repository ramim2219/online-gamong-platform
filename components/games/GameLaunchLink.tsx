"use client";

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";

import { beginGameLaunchFullscreen } from "@/lib/game-fullscreen";

interface GameLaunchLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  launchFullscreen?: boolean;
}

export default function GameLaunchLink({
  href,
  children,
  className,
  ariaLabel,
  launchFullscreen = true,
}: GameLaunchLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      !launchFullscreen ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    // Must run synchronously inside the actual user click. Do not move this
    // request into an effect after Next.js has navigated to the game route.
    beginGameLaunchFullscreen();
  }

  return (
    <Link
      href={href}
      prefetch={false}
      aria-label={ariaLabel}
      className={className}
      onClick={handleClick}
    >
      {children}
    </Link>
  );
}
