NUMBER TILES v3 — COMPLETE UPDATED PROJECT PACK

Merge this archive into the existing gaming-platform project.

What changed:
- Single simple generated background shared by every screen.
- Updated gameplay interface reference and thumbnail.
- Bottom-to-top Current Block flight animation.
- Current Block / Next Block launcher.
- Three discard lives with a working Discard action.
- Four-direction exponential merge formula: V × 2^(N - 1).
- Continuous chain merge; no new block until the board is stable.
- Animated Combo X1, X2, X3... badges.
- Exactly 3 chain merges = NICE; more than 3 = UNBELIEVABLE.
- Individual transparent combo images and updated How-to-Play image.
- Refreshed glossy tile bases and white number glyphs.
- Removed unused old backgrounds, board frame, button atlas, HUD panels, icons and audio files.

Rules:
- docs/NUMBER_TILES_COMPLETE_RULES_v3.pdf
- docs/NUMBER_TILES_COMPLETE_RULES_v3.md

After merging into the full project, run:
npm run typecheck
npm run lint
npm run test
npm run build
