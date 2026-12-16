# NUMBER TILES — Complete Game Rules v4.0

## 1. Core Gameplay
- Board size: **5 columns × 6 rows**.
- The first tile is **2**.
- There is no time limit and no maximum tile value.
- The player selects a column. The Current Block launches from the bottom and flies/slides upward.
- The block **attaches at the top** of the selected column, filling each column from **top to bottom**.

## 2. Current Block, Next Block and Lives
- **Current Block:** the large tile above the launcher; this is the tile placed on the board next.
- **Next Block:** the smaller tile below Current. The instant Current launches, Next immediately moves into the Current position and a fresh random tile appears in the Next position.
- The player starts with **3 lives**.
- Pressing **Discard** consumes one life and throws away the Current Block. Next immediately becomes Current and a fresh Next Block is generated.
- Discard does not place a tile, add score, or trigger a merge.

## 3. Random Block Generation
- New blocks are generated randomly from the unlocked value range.
- If the highest unlocked tile in the current run is `H`, the next block can be **any power-of-two tile from 2 up to H**.
- Example: if the highest unlocked tile is **128K**, the next block may randomly be 2, 4, 8, 16, 32, 64, 128, 256, 512, 1K, 2K, 4K, 8K, 16K, 32K, 64K, or 128K.

## 4. Merge Directions
- Matching tiles merge only when connected **up, down, left, or right**.
- Diagonal contact does not count.
- A connected group is found from the placed tile.
- All equal tiles in that connected group merge together as one group.

## 5. Exponential Merge Formula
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

## 6. Continuous Chain Merge
1. The placed tile checks its four orthogonal neighbours.
2. If a matching group exists, the entire connected group merges.
3. The new tile remains at the merge anchor.
4. After a merge, each column compacts **upward** so tiles remain attached to the top.
5. The board is checked again. If another matching group is available, the chain continues.
6. The chain ends only when the board is stable.

**No new block appears while a merge or chain merge is running.** Player input stays locked until the board is stable.

## 7. Combo Feedback
- **Combo X1 is not shown.**
- Combo display starts from **Combo X2**.
- Each merge resolution after the first in the same placement increments the combo: **Combo X2, Combo X3, Combo X4**, and so on.
- The matching Combo badge appears with a pop/bounce animation.
- Exactly **3 chain merge resolutions** show **NICE!**
- More than **3 chain merge resolutions** show **UNBELIEVABLE!**
- When **NICE!** or **UNBELIEVABLE!** is shown, the combo badge is **hidden**.

## 8. Score
- Each merge adds the resulting tile value to the score.
- Every chain merge result is added to the same move's score.
- Best score is stored locally in the browser.
- Highest Tile records the largest tile reached in the current run.

## 9. Game Over
- A full column cannot receive another block.
- The player may choose another column or discard the Current Block if lives remain.
- Game Over occurs when the board is full after all automatic chain merges and upward compaction have finished.

## 10. Controls
- **Tap / Click a board column:** launch the Current Block into that column.
- **Left / Right:** select a column.
- **Space / Enter:** launch into the selected column.
- **Discard:** spend one life to discard the Current Block.
- **Escape:** pause or resume.
