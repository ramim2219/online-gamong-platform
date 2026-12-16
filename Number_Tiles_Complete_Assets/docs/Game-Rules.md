# NUMBER TILES — Complete Game Rules & Design Specification

## 1. Game Overview
Number Tiles is an endless number-merging puzzle. The player launches the current number tile into one of five columns on a 5-column × 6-row board. Tiles with the same value that are connected orthogonally (up, down, left, right) form one merge group. Diagonal contact never counts.

## 2. Starting Rules
- The first tile is always **2**.
- The board starts empty.
- The player sees the Current Tile and the Next Tile.
- Tap/click a column to launch the Current Tile upward. It occupies the lowest empty cell in that column.
- A full column cannot receive a tile.
- There is no timer and no maximum tile value.

## 3. Four-Direction Group Merge
After a tile lands, inspect the board in four directions: Up, Down, Left and Right. Find the complete connected group of tiles that have exactly the same value as the landed tile.

- A group of 2 matching tiles merges.
- A group of 3 matching tiles merges as a triple.
- A group of 4 matching tiles merges as a quadruple.
- A group of 5 or more matching tiles also merges as one group.
- All connected matching tiles are consumed together; they are not split into pairs.

**Merge value formula:** `newValue = oldValue × groupSize`

Examples:
- `2 + 2 = 4`
- `2 + 2 + 2 = 6`
- `2 + 2 + 2 + 2 = 8`
- `4 + 4 + 4 = 12`
- `8 + 8 + 8 + 8 = 32`

The new tile is placed at the landing tile's cell (the merge anchor). The other cells in the group become empty.

## 4. Continuous Chain Merge
After each merge:
1. Keep the newly created tile at the merge anchor.
2. Check its four orthogonal neighbours again.
3. If one or more neighbouring tiles have exactly the same new value, collect the full connected group of that value.
4. Merge the group using the same `newValue = value × groupSize` rule.
5. Repeat until no matching orthogonal neighbour remains.

A chain may continue through several different values. Example: three 2 tiles become 6; if the resulting 6 touches another 6, they become 12; if that 12 touches another 12, they become 24.

## 5. No New Tile During a Merge
- The Current Tile is consumed when it lands.
- No replacement tile is generated while any merge animation or chain merge is running.
- The game waits until the board reaches a stable state (no more automatic merges).
- Only then does the Next Tile become the new Current Tile and a new Next Tile get generated.
- This prevents a new tile from interrupting or changing a chain reaction.

## 6. Gravity and Board Stability
After a merge removes cells, tiles above empty spaces in the same column fall downward to fill the gaps, preserving their top-to-bottom order. After gravity finishes, the board is checked again for a new connected matching group. If gravity creates a match, the chain continues before the next tile is spawned.

## 7. Board and Controls
- Recommended board: 5 columns × 6 rows.
- Mobile: tap a column.
- Desktop: click a column; optional keyboard controls use Left/Right to choose a column and Space/Enter to launch.
- The player can select any column with at least one empty cell.
- The board is portrait-oriented and the current/next tiles are shown below it.

## 8. Number Growth — No Maximum
There is no highest-number cap. Values are stored as integers (preferably BigInt in JavaScript once values may exceed Number.MAX_SAFE_INTEGER). Display formatting may use K, M, B, T, Qa, Qi and scientific notation at very large values. The display format must never change the stored numeric value.

## 9. Score
- Each merge awards points equal to the value of the newly created tile.
- Every merge in a chain adds to the score.
- Optional combo bonus can be applied for long chains, but the base score must remain deterministic.
- Best Score is saved locally and updated whenever the current score exceeds it.
- Highest Tile is the largest tile created during the run.

## 10. Game Over
A full column alone does not end the game if another column has space. After all merges and gravity have completed, Game Over occurs only when every column is full and no valid placement or automatic merge remains.

## 11. Audio and Animation
- Tile launch: short soft whoosh.
- Tile landing: light pop.
- Pair merge: small bright chime.
- Triple/quadruple merge: stronger layered chime.
- Chain merge: rising combo sequence.
- Large merge: celebratory burst.
- No tile spawn during merge animation.
- Keep animation readable; do not block input longer than the active resolution sequence.

## 12. User Interface
Main Menu: Play, How to Play, High Score, Settings.
Gameplay: Pause, Score, Best Score, Highest Tile, Board, Current Tile, Next Tile.
Pause: Resume, Restart, Home, Settings.
Game Over: Final Score, Best Score, Highest Tile, Play Again, Home.
Settings: Music volume, SFX volume, mute toggles, optional vibration.

## 13. Important Implementation Notes
Use a flood-fill / breadth-first search from the landing cell to find every orthogonally connected tile with the same value. Do not check diagonals. Resolve the entire connected group atomically. After merge, apply column gravity, then search again around the anchor (and any board area affected by gravity). Do not spawn the next tile until the board is stable.

## 14. Suggested Pseudocode
```text
place currentTile in lowestEmptyCell(selectedColumn)
anchor = placedCell

while true:
    group = floodFill(anchor, sameValue, directions=[up, down, left, right])
    if group.size < 2:
        break

    oldValue = board[anchor].value
    newValue = oldValue * group.size

    clear every cell in group
    board[anchor] = Tile(newValue)
    score += newValue
    highestTile = max(highestTile, newValue)

    play merge animation and sound
    apply gravity to each column
    wait for animation to finish

    # The next loop checks again; if the new tile touches an equal value,
    # the chain continues. If not, the loop stops.

if board is stable:
    currentTile = nextTile
    nextTile = generateNextTile()
    if no column has an empty cell:
        gameOver()
```

## 15. Core Rules Summary
- Start with 2.
- Merge in four directions only.
- Merge every connected same-value tile in the group (2, 3, 4 or more).
- Result = tile value × number of tiles in that merge group.
- Chain merge continues until no adjacent matching tile remains.
- No new tile is generated until the entire chain is complete.
- No maximum number limit.
- Game Over only when the stable board is full and no move is possible.
