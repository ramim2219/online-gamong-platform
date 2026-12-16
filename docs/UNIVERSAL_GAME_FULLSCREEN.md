# Universal Game Fullscreen & Responsive Player Update

## What changed

- Replaced the shared site search `<form>` with an accessible `role="search"` container. Enter submits the search from the input, and the search button invokes the same submit handler. This avoids the reported browser-extension mutation of the form element (`__gcruniqueid`) while preserving search behavior.
- Added `GameLaunchLink`, used by all published `GameCard` links and Recently Played links.
- A normal left-click on a published game requests fullscreen on `document.documentElement` synchronously in the click handler, before Next.js client navigation. Modifier-clicks and non-primary clicks keep their normal browser behavior.
- Added a session-based CSS fallback for browsers that do not support fullscreen on the document element or reject the request.
- `AppShell` hides the website header, sidebar, footer, and mobile navigation while a game launch is fullscreen.
- The game details route keeps only the game panel visible during launch fullscreen. Exiting fullscreen reveals the original game details page again.
- Updated the shared fullscreen hook so Unified Game Player games recognize both native document fullscreen and the CSS fallback.
- Updated Number Tiles to synchronize its own full-screen layout with the shared launch flow.
- Added shared responsive sizing and safe-area rules for embedded and fullscreen game panels.

## Fullscreen behavior

1. User clicks a published game card or a Recently Played game.
2. `GameLaunchLink` stores the launch flag and immediately calls `document.documentElement.requestFullscreen()` when available.
3. Next.js navigates to `/games/<slug>` without a full document reload.
4. `AppShell` hides site navigation. The game details page hides its breadcrumb, details header, and related-games section while fullscreen is active.
5. The game panel fills the viewport and shows its own Play Now/menu UI.
6. The in-game Exit Fullscreen control pauses an active run and exits fullscreen. The game details page becomes visible again.
7. Browser Escape also exits native fullscreen. In the CSS fallback, Escape clears the launch state.

## Browser compatibility notes

- Fullscreen API requests must be initiated directly from a user gesture. Do not move the request into `useEffect` after route navigation.
- Some mobile browsers do not allow fullscreen on `document.documentElement`. The CSS fallback still fills the available viewport and hides website navigation, but cannot hide the browser's own address/tool bars.
- If a browser extension continues to modify DOM attributes during hydration, verify once in a private/incognito window with extensions disabled. An application cannot prevent an extension from changing arbitrary DOM nodes.

## Verification

- TypeScript: passed in the provided Linux workspace.
- ESLint: zero errors in modified files. The whole-project lint reports four existing warnings in `games/number-tiles/NumberTiles.tsx` (one ref cleanup warning and three raw `<img>` warnings).
- Vitest could not start in the provided Linux workspace because the installed dependencies do not include the platform-specific Rolldown native binding (`@rolldown/binding-wasm32-wasi`).
- Next.js production build could not start because the Linux SWC binary is absent and the environment could not reach the npm registry to download it. Run the full commands on the Windows development machine.

## Windows verification commands

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
npm run dev
```

## Manual checks

- Open a published game from Home, All Games, Categories, Search, and Recently Played.
- Confirm the game panel fills the screen and the website navigation disappears.
- Confirm the Play Now/menu screen is visible and the game can be started.
- Exit fullscreen from the in-game control and confirm the game details page appears.
- Press browser Escape and confirm the game pauses and the details page returns.
- Repeat on desktop, Android portrait, Android landscape, and a narrow 360px viewport.
- Confirm Coming Soon games still open their details page normally without entering fullscreen.
- Confirm Search works with both Enter and the search button.
