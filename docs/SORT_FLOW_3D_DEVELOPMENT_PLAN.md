# Sort & Flow 3D — Development Plan

## Game identity

- **Title:** Sort & Flow 3D
- **Slug:** `sort-flow-3d`
- **Game ID:** `game-007`
- **Engine:** Three.js
- **Category:** Puzzle
- **Player:** Existing Unified Game Player + Common Game SDK
- **Runtime:** Existing Three.js adapter and game registry

## Core gameplay

A single conveyor carries colored blocks toward a three-way diverter. The player selects one of three sorting lanes:

- Ruby (red)
- Aqua (blue)
- Gold (yellow)

A block is sorted when it reaches the diverter while its matching lane is selected. Correct sorting gives 10 points. Every third consecutive correct sort gives an additional 5-point combo bonus. Completing a level adds a level-completion bonus, increases the target and makes the conveyor faster.

A wrong lane costs one life and leaves the block jammed on the conveyor. The player can recover a jammed block by selecting its matching lane. The game ends when all three lives are lost or the conveyor queue reaches its capacity of five blocks.

## Controls

- **Desktop:** Left / Right Arrow or A / D changes the selected lane.
- **Mouse:** Click the left, center or right area of the game view to select a lane.
- **Mobile:** Tap one of the three on-screen lane buttons.
- **Pause:** Escape / P through the existing Game SDK.

## Architecture integration

The game reuses the existing platform systems:

1. `ThreeGameAdapter` creates and owns the WebGL renderer, animation loop, resize observer and cleanup lifecycle.
2. `BaseThreeGameScene` provides the shared scene context and SDK score/game-over helpers.
3. `GameSDK` owns score, high score, pause/resume, restart, settings and game-over lifecycle.
4. `GameLoader` lazy-loads the new game through `core/game-loader/registry/game-registry.ts`.
5. `UnifiedGamePlayer` supplies the common Play Now, HUD, fullscreen and pause overlays.
6. Existing game catalog metadata makes the game visible on `/games`, search and its details route.

No new runtime dependency is required.

## Implementation phases

| Phase | Scope | Status |
|---|---|---|
| 1 | Game rules, level tuning and deterministic puzzle model | Implemented |
| 2 | 3D factory, conveyor, rollers, sorting bins and diverter | Implemented |
| 3 | Block spawning, sorting, jam recovery, combo, lives and levels | Implemented |
| 4 | Keyboard, pointer and mobile touch controls | Implemented |
| 5 | Game registry, catalog, details page, score and high-score integration | Implemented |
| 6 | Final art/audio pass, device-specific balancing and manual regression | Pending manual review |

## Automated checks

Run from the project root:

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
```

## Manual test checklist

- Open `/games/sort-flow-3d` and confirm the game card and details page are visible.
- Click **Play Now** and confirm the 3D conveyor scene appears.
- Confirm blocks spawn and move toward the diverter.
- Test Left / Right Arrow and A / D lane selection.
- Click each lane button and click each third of the canvas.
- Correctly route a block and confirm the score increases.
- Route a block incorrectly and confirm one life is removed and the block jams.
- Select the jammed block's matching lane and confirm it clears.
- Confirm every third correct sort gives a combo bonus.
- Complete the level and confirm the level and target increase.
- Lose all lives or fill the conveyor queue and confirm Game Over.
- Test Pause, Resume, Restart, Fullscreen and Play Again.
- Test on a narrow mobile viewport and confirm lane buttons remain tappable without page scrolling.
- Navigate away during gameplay and return; confirm there is no duplicate canvas.
- Reload the page and confirm the local high score persists.
- Confirm Snake, Number Tiles and Rolling Ball still work.
