"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

export function useGameFullscreen() {
  const fullscreenRef =
    useRef<HTMLDivElement>(null);

  const [isFullscreen, setIsFullscreen] =
    useState(false);

  const enterFullscreen =
    useCallback(async () => {
      const element =
        fullscreenRef.current;

      if (!element) {
        return;
      }

      setIsFullscreen(true);

      try {
        if (
          typeof element.requestFullscreen ===
          "function"
        ) {
          await element.requestFullscreen();
        }
      } catch {
        // CSS fullscreen fallback remains active.
      }
    }, []);

  const exitFullscreen =
    useCallback(async () => {
      setIsFullscreen(false);

      try {
        if (
          document.fullscreenElement ===
          fullscreenRef.current
        ) {
          await document.exitFullscreen();
        }
      } catch {
        // CSS fullscreen is already disabled.
      }
    }, []);

  const toggleFullscreen =
    useCallback(async () => {
      if (isFullscreen) {
        await exitFullscreen();
      } else {
        await enterFullscreen();
      }
    }, [
      isFullscreen,
      enterFullscreen,
      exitFullscreen,
    ]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };

    document.addEventListener(
      "fullscreenchange",
      handleFullscreenChange
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    const previousHtmlOverflow =
      document.documentElement.style.overflow;

    const previousOverscroll =
      document.body.style.overscrollBehavior;

    document.body.style.overflow =
      "hidden";

    document.documentElement.style.overflow =
      "hidden";

    document.body.style.overscrollBehavior =
      "none";

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.documentElement.style.overflow =
        previousHtmlOverflow;

      document.body.style.overscrollBehavior =
        previousOverscroll;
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