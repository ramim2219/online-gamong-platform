# Parking Jam 3D — Integration Notes

## Implemented
- 30 level campaign: Beginner (1–10), Intermediate (11–20), Advanced (21–30).
- 6×6 parking board with horizontal and vertical vehicles.
- Vehicles slide only along their orientation; collisions with vehicles and obstacles are blocked.
- Each vehicle must fully leave the board through a compatible edge exit.
- Intermediate/Advanced layouts introduce cones, barriers, concrete barriers and hazard tiles.
- Drag controls support mouse and touch.
- Undo, Hint, Pause/Resume, Restart, level selection and Home.
- Move limits, 1–3 star rating, coin rewards and unlocked-level persistence.
- Uses the supplied transparent car sprites, obstacles, UI buttons and icons.
- Generated levels are checked for a direct exit sequence; deadlocked random layouts fall back to a guaranteed-solvable layout.

## Files
- `games/parking-jam-3d/` — game implementation and puzzle model.
- `public/games/parking-jam-3d/` — all supplied images and thumbnail.
- `data/games.ts` — public game metadata, rules, controls and features.
- `core/game-loader/registry/game-registry.ts` — shared loader registration.
- `tests/parking-jam-3d/model.test.ts` — puzzle model tests.
- `tests/game-loader/parking-jam-published.test.ts` — publication/registry tests.

## Apply
Extract this ZIP into the project root, allowing files to merge/overwrite.

Then run in PowerShell:
```powershell
npm run typecheck
npm run lint
npm run test
npm run build
```

Start the project:
```powershell
npm run dev
```
Open `/games/parking-jam-3d`.

## Asset note
The supplied ZIP contains image assets but no audio files. This implementation therefore does not pretend to play background music or sound effects. Audio can be added later when audio assets are supplied.
