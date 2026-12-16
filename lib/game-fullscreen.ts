export const GAME_LAUNCH_FULLSCREEN_KEY =
  "gaming-platform:game-launch-fullscreen";

export const GAME_FULLSCREEN_CHANGE_EVENT =
  "gaming-platform:game-fullscreen-change";

function dispatchFullscreenChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new Event(GAME_FULLSCREEN_CHANGE_EVENT)
    );
  }
}

export function isGameLaunchFullscreenRequested(): boolean {
  if (typeof window === "undefined") return false;

  try {
    return (
      window.sessionStorage.getItem(
        GAME_LAUNCH_FULLSCREEN_KEY
      ) === "1"
    );
  } catch {
    return false;
  }
}

export function isGameLaunchFullscreenActive(): boolean {
  if (typeof document === "undefined") return false;

  return (
    document.fullscreenElement === document.documentElement ||
    isGameLaunchFullscreenRequested()
  );
}

/**
 * Called directly from a playable game's click handler so the browser's
 * transient user activation is still available to request fullscreen.
 * The session flag also provides a CSS fullscreen fallback on browsers
 * that do not support fullscreen on the document element.
 */
export function beginGameLaunchFullscreen(): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  try {
    window.sessionStorage.setItem(
      GAME_LAUNCH_FULLSCREEN_KEY,
      "1"
    );
  } catch {
    // Native fullscreen can still work when storage is unavailable.
  }

  const root = document.documentElement;

  if (document.fullscreenElement === root) {
    dispatchFullscreenChange();
    return;
  }

  if (typeof root.requestFullscreen === "function") {
    void root.requestFullscreen().catch(() => {
      // AppShell reads the session flag after route navigation and
      // switches to the fixed-position CSS fullscreen fallback.
      dispatchFullscreenChange();
    });
  } else {
    dispatchFullscreenChange();
  }
}

export async function exitGameLaunchFullscreen(): Promise<void> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  try {
    window.sessionStorage.removeItem(
      GAME_LAUNCH_FULLSCREEN_KEY
    );
  } catch {
    // Continue with native fullscreen cleanup when possible.
  }

  if (
    document.fullscreenElement === document.documentElement &&
    typeof document.exitFullscreen === "function"
  ) {
    try {
      await document.exitFullscreen();
    } catch {
      // The CSS fallback is removed below even if native exit fails.
    }
  }

  dispatchFullscreenChange();
}

export function clearGameLaunchFullscreenRequest(): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.removeItem(
      GAME_LAUNCH_FULLSCREEN_KEY
    );
  } catch {
    // Ignore unavailable session storage.
  }
}

export function notifyGameFullscreenChange(): void {
  dispatchFullscreenChange();
}
