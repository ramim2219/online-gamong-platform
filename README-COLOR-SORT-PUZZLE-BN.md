# Color Sort Puzzle — Minimalist Chalkboard Edition

## Visual update
- Charcoal-black background with a subtle doodle pattern.
- Compact sky-blue controls inspired by the supplied screenshots.
- Centered level label and a small coin counter.
- Thin white outlined glass tubes with a transparent viewing area.
- Flat, vivid liquid colors without the previous 3D haze, neon glow or heavy reflections.
- Responsive tube grid for phones and larger screens.

## Level progression (Levels 1–30)
- Levels 1–12: bottle count increases from 2 to 13, one additional bottle per level.
- Levels 13–20: fixed 12 bottles; color count and scramble complexity increase through the stage.
- Levels 21–30: fixed 16 bottles with 14 distinct colors and a harder scramble.
- Background theme changes at Level 13 and Level 21.
- Level 30 is the campaign finish; the game does not automatically advance to Level 31.

## Gameplay
1. Tap a tube to select it.
2. Tap another tube to pour the top connected color group.
3. The destination must be empty or have the same color at the top.
4. The destination must have enough capacity for the transferred group.
5. Sort all colors to finish the level. Progressive levels remain unlimited.

## Controls
- Gear: toggle sound/music.
- Star: hint.
- Curved arrow: undo.
- Circular arrow: restart.
- Bottom pause and home controls.

## Audio
New original short effects are included for button taps, tube selection, liquid glug/pour, pour completion, invalid moves, hints, undo, level completion, level up and victory. The existing background music is retained.

## Updated files
- `games/color-sort-puzzle/ColorSortPuzzleGame.ts`
- `games/color-sort-puzzle/model.ts`
- `tests/color-sort-puzzle/model.test.ts`
- `app/globals.css`
- `public/games/color-sort-puzzle/images/backgrounds/doodle-background.svg`
- `public/games/color-sort-puzzle/images/assets/tube-outline.svg`
- `public/games/color-sort-puzzle/thumbnail.webp`
- `public/games/color-sort-puzzle/audio/sfx/*.wav`
- `public/games/color-sort-puzzle/docs/Color_Sort_Puzzle_Rules.pdf`


## Final Glass Overflow Fix (SVG)

Liquid segments are now rendered as SVG rectangles inside a clipPath matching the actual inner chamber of `tube-outline.svg` (viewBox 207 × 365). This removes the old percentage-positioned nested span layout, which could let the top liquid appear above the glass rim. Each segment is positioned bottom-to-top in the four-slot chamber. The glass outline remains on top of the liquid layer.
