# Number Tiles v4.3 — Integration Notes

This package updates the Number Tiles game with the latest requested gameplay rules and visuals.

## Key updates in v4
- Blocks fly from the bottom and attach at the TOP of the selected column.
- Columns fill from top to bottom.
- After merges, tiles compact upward and stay attached to the top.
- Random new blocks now come from the full unlocked range: 2 up to the highest unlocked tile in the current run.
- Combo display starts from Combo X2.
- Combo X1 is removed.
- NICE / UNBELIEVABLE hide the combo badge while they are shown.
- A new generated gameplay thumbnail/reference image is included.
- The simple single background is still used for all screens.
- Runtime combo assets now include only Combo X2–X5, Nice and Unbelievable.

## Main files
- `games/number-tiles/model.ts`
- `games/number-tiles/NumberTiles.tsx`
- `games/number-tiles/number-tiles.module.css`
- `public/games/number-tiles/thumbnail.webp`
- `public/games/number-tiles/ui/combos/*.png`
- `docs/NUMBER_TILES_COMPLETE_RULES_v4.md`
- `docs/NUMBER_TILES_COMPLETE_RULES_v4.pdf`

## Run
Merge these files into the main gaming-platform project and run:
1. `npm run typecheck`
2. `npm run lint`
3. `npm run test`
4. `npm run build`
5. `npm run dev`

- Combo / Nice / Unbelievable popups were refreshed with new simpler artwork.
- Current and Next block stack layout was fixed to prevent Next from overflowing over Current.

- Combo X2–X5, NICE and UNBELIEVABLE graphics refreshed without decorative 2/4/16 tiles.

- On launch, the Next Block immediately slides into the Current position and a fresh random Next Block appears; this happens before the outgoing tile finishes its flight/merge animation.
