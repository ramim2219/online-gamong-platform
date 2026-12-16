"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import MobileMenu from "@/components/layout/MobileMenu";
import MobileNav from "@/components/layout/MobileNav";
import {
  GAME_FULLSCREEN_CHANGE_EVENT,
  clearGameLaunchFullscreenRequest,
  isGameLaunchFullscreenRequested,
  notifyGameFullscreenChange,
} from "@/lib/game-fullscreen";

interface AppShellProps {
  children: ReactNode;
  footer: ReactNode;
}

export default function AppShell({
  children,
  footer,
}: AppShellProps) {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGameFullscreen, setIsGameFullscreen] = useState(false);

  const openMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(true);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    const isGameDetailsRoute =
      pathname.startsWith("/games/") && pathname !== "/games/";
    const navigatedAwayFromGame =
      previousPathname.current.startsWith("/games/") &&
      !isGameDetailsRoute;
    previousPathname.current = pathname;

    if (navigatedAwayFromGame) {
      clearGameLaunchFullscreenRequest();
      if (document.fullscreenElement === document.documentElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
    }

    let wasDocumentFullscreen =
      document.fullscreenElement === document.documentElement;

    const syncFullscreenState = () => {
      const isDocumentFullscreen =
        document.fullscreenElement === document.documentElement;

      // If the browser's Escape key exits native fullscreen, discard the
      // pending CSS fallback flag as well.
      if (
        wasDocumentFullscreen &&
        !isDocumentFullscreen &&
        document.fullscreenElement === null
      ) {
        clearGameLaunchFullscreenRequest();
      }

      const useCssFallback =
        isGameDetailsRoute &&
        isGameLaunchFullscreenRequested();

      const nextFullscreen =
        isDocumentFullscreen || useCssFallback;

      if (nextFullscreen) {
        setIsMobileMenuOpen(false);
      }

      setIsGameFullscreen(nextFullscreen);
      wasDocumentFullscreen = isDocumentFullscreen;
    };

    const handleFallbackEscape = (event: KeyboardEvent) => {
      if (
        event.key !== "Escape" ||
        document.fullscreenElement ||
        !isGameLaunchFullscreenRequested()
      ) {
        return;
      }

      clearGameLaunchFullscreenRequest();
      setIsGameFullscreen(false);
      notifyGameFullscreenChange();
    };

    syncFullscreenState();

    document.addEventListener(
      "fullscreenchange",
      syncFullscreenState
    );
    window.addEventListener(
      GAME_FULLSCREEN_CHANGE_EVENT,
      syncFullscreenState
    );
    window.addEventListener(
      "keydown",
      handleFallbackEscape
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        syncFullscreenState
      );
      window.removeEventListener(
        GAME_FULLSCREEN_CHANGE_EVENT,
        syncFullscreenState
      );
      window.removeEventListener(
        "keydown",
        handleFallbackEscape
      );
    };
  }, [pathname]);

  return (
    <div
      className={
        "flex min-h-dvh w-full min-w-0 flex-col " +
        "bg-background text-foreground " +
        (isGameFullscreen ? "game-app-shell--fullscreen" : "")
      }
    >
      {!isGameFullscreen && (
        <a
          href="#main-content"
          className="fixed left-4 top-4 z-[60] -translate-y-24 rounded-lg bg-primary px-4 py-3 text-white focus:translate-y-0"
        >
          Skip to content
        </a>
      )}

      {!isGameFullscreen && <Header onMenuClick={openMobileMenu} />}

      <div className="flex w-full min-w-0 flex-1 game-app-shell-body">
        {!isGameFullscreen && <Sidebar />}

        <div className="flex min-w-0 flex-1 flex-col game-app-shell-content">
          <main
            id="main-content"
            tabIndex={-1}
            className={
              "w-full min-w-0 flex-1 " +
              (isGameFullscreen ? "game-app-main--fullscreen" : "")
            }
          >
            {children}
          </main>

          {!isGameFullscreen && footer}
        </div>
      </div>

      {!isGameFullscreen && (
        <>
          <MobileMenu
            isOpen={isMobileMenuOpen}
            onClose={closeMobileMenu}
          />
          <MobileNav />
        </>
      )}
    </div>
  );
}
