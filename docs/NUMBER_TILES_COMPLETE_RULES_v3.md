# NUMBER TILES — Complete Game Rules v3.0

## 1. Core Gameplay
- Board size: **5 columns × 6 rows**.
- Starting tile: **2**.
- There is no time limit and no maximum tile value.
- The player selects a column. The Current Block launches from the bottom and flies/slides upward into the lowest empty position in that column.

## 2. Current Block, Next Block and Lives
- **Current Block:** the large tile above the launcher; this is the tile placed on the board next.
- **Next Block:** the smaller tile below Current; it becomes Current after a placement or discard.
- The player starts with **3 lives**.
- Pressing **Discard** consumes one life and throws away the Current Block. Next becomes Current and a new Next Block is generated.
- Discard does not place a tile, add score, or trigger a merge.
- The Discard button is disabled after all 3 lives are used.

## 3. Merge Directions
- Matching tiles merge only when connected **up, down, left, or right**.
- Diagonal contact does not count.
- A connected group is found with flood-fill/BFS from the placed tile.
- All equal tiles in that connected group merge together as one group.

## 4. Exponential Merge Formula
For a connected group containing `N` equal tiles, each with value `V`:

**Result = V × 2^(N − 1)**

| Connected group | Result |
|---|---:|
| 2 + 2 | 4 |
| 2 + 2 + 2 | 8 |
| 2 + 2 + 2 + 2 | 16 |
| 2 + 2 + 2 + 2 + 2 | 32 |
| 4 + 4 + 4 | 16 |
| 8 + 8 + 8 + 8 | 64 |

## 5. Continuous Chain Merge
1. The placed tile checks its four orthogonal neighbours.
2. If a matching group exists, the entire connected group merges.
3. The new tile remains at the merge anchor.
4. Gravity pulls tiles down within their own columns while preserving their order.
5. The board is checked again. If another matching group is available, the chain continues.
6. The chain ends only when the board is stable.

**No new block appears while a merge or chain merge is running.** Player input stays locked until the board is stable.

## 6. Combo Feedback
- Each merge resolution in the same placement increments the combo: **Combo X1, Combo X2, Combo X3**, and so on.
- The matching Combo sticker appears with a pop/bounce animation.
- Exactly **3 chain merge resolutions** show **NICE!**
- More than **3 chain merge resolutions** show **UNBELIEVABLE!**
- The celebration does not change the merge formula or score.

## 7. Score
- Each merge adds the resulting tile value to the score.
- Every chain merge result is added to the same move's score.
- Best score is stored locally in the browser.
- Highest Tile records the largest tile reached in the current run.

## 8. Game Over
- A full column cannot receive another block.
- The player may choose another column or discard the Current Block if lives remain.
- Game Over occurs when the board is full after all automatic chain merges and gravity have finished.

## 9. Controls
- **Tap / Click a board column:** launch the Current Block into that column.
- **Left / Right:** select a column.
- **Space / Enter:** launch into the selected column.
- **Discard:** spend one life to discard the Current Block.
- **Escape:** pause or resume.

## 10. Audio and Settings
- Menu and gameplay background music are separate loops.
- Sound effects can be enabled or disabled independently.
- Music and sound settings are available from the menu and settings overlay.

## 11. Implementation Notes
- Use JavaScript `BigInt` for tile values and score to avoid precision limits.
- Use flood fill/BFS with only four neighbours; never include diagonals.
- Resolve the complete connected group atomically.
- Keep the board stable before promoting Next Block to Current Block.
- Use the same single generated background on menu, help, gameplay, pause and game-over screens.
