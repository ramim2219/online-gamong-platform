NUMBER TILES — COMPLETE ASSETS PACK

Theme: Candy Jelly Puzzle
Target: Portrait mobile / HTML5 browser game

FOLDERS
backgrounds/             Main menu, gameplay, game over, tutorial backgrounds
tiles/base/              Blank glossy tile bases for dynamic number rendering
fonts/glyphs/            Individual number/suffix glyph PNG files
fonts/                   TTF fonts and number font sprite sheet
ui/buttons/              Separate labeled button PNG files
ui/icons/                Separate icon and power-up PNG files
ui/hud/                  Score, Best Score, Highest Tile, Level, Current, Next panels
ui/board/                5x6 board frame PNG
effects/merge/           Transparent merge burst frames
audio/sfx/               Original synthesized WAV sound effects
audio/music/             Original synthesized menu and gameplay music
docs/                    Complete Rules PDF and Markdown rules
previews/                Contact sheets / overview images

CORE MERGE RULE
A connected orthogonal group of N equal-value tiles merges into one tile:
newValue = oldValue * N.
Check Up, Down, Left, Right only. No diagonal merge.
After each merge, check again and continue chain merges until stable.
Do not generate a new tile during merge/chain animation. Generate the next tile only
after all merges and gravity have finished. There is no maximum number value.

BOARD / TURN
Recommended board: 5 columns x 6 rows. Start with 2. Tap/click a column to place
the current tile in the lowest empty cell. A full column is unavailable, but it
does not cause Game Over while other columns have space.

AUDIO
WAV files are included for compatibility. If ffmpeg was available, OGG and MP3
versions are also included. Music loops are original synthesized compositions.
Use separate Music and SFX volume controls and honor browser autoplay restrictions.

NUMBER DISPLAY
Tile base images are blank so numbers can be drawn dynamically using the included
glyph PNGs or TTF font. Store very large values using JavaScript BigInt; abbreviate
only for display (K, M, B, T, etc.) without changing the stored value.

IMPORTANT
This is an asset and design pack, not a playable game. All numeric gameplay rules
are specified in docs/Number_Tiles_Complete_Game_Rules.pdf.
