"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  GAME_FULLSCREEN_CHANGE_EVENT,
  clearGameLaunchFullscreenRequest,
  exitGameLaunchFullscreen,
  isGameLaunchFullscreenActive,
  notifyGameFullscreenChange,
} from "@/lib/game-fullscreen";

export function useGameFullscreen() {
  const fullscreenRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const enterFullscreen = useCallback(async () => {
    const element = fullscreenRef.current;

    if (!element) return;

    if (isGameLaunchFullscreenActive()) {
      setIsFullscreen(true);
      return;
    }

    setIsFullscreen(true);

    try {
      if (typeof element.requestFullscreen === "function") {
        await element.requestFullscreen();
      }
    } catch {
      // Keep the fixed-position CSS fullscreen fallback active.
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    setIsFullscreen(false);

    if (isGameLaunchFullscreenActive()) {
      await exitGameLaunchFullscreen();
      return;
    }

    try {
      if (
        document.fullscreenElement === fullscreenRef.current &&
        typeof document.exitFullscreen === "function"
      ) {
        await document.exitFullscreen();
      }
    } catch {
      // The CSS fullscreen state is already disabled.
    }

    clearGameLaunchFullscreenRequest();
    notifyGameFullscreenChange();
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (isFullscreen) {
      await exitFullscreen();
    } else {
      await enterFullscreen();
    }
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  useEffect(() => {
    let wasDocumentFullscreen =
      document.fullscreenElement === document.documentElement;

    const syncFullscreenState = () => {
      const isDocumentFullscreen =
        document.fullscreenElement === document.documentElement;

      if (
        wasDocumentFullscreen &&
        !isDocumentFullscreen &&
        document.fullscreenElement === null
      ) {
        clearGameLaunchFullscreenRequest();
      }

      const isOwnFullscreen =
        document.fullscreenElement === fullscreenRef.current;

      setIsFullscreen(
        isOwnFullscreen ||
        isDocumentFullscreen ||
        isGameLaunchFullscreenActive()
      );

      wasDocumentFullscreen = isDocumentFullscreen;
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

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        syncFullscreenState
      );
      window.removeEventListener(
        GAME_FULLSCREEN_CHANGE_EVENT,
        syncFullscreenState
      );
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;

    const previousOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousOverscroll = document.body.style.overscrollBehavior;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";

    return () => {
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overscrollBehavior = previousOverscroll;
    };
  }, [isFullscreen]);

  return {
    fullscreenRef,
    isFullscreen,
    enterFullscreen,
    exitFullscreen,
    toggleFullscreen,
  };
}
