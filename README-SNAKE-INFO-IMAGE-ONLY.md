# Snake information image-only overlay update

This update changes only `components/games/player/GameOverlay.tsx`.

When the About, How to Play, Tips & Tricks, or Controls & Rules button is selected:
- The existing Snake menu background remains visible.
- The selected detail image is shown directly over that background.
- No additional dark backdrop, modal card, border, panel background, or shadow is added.
- The other menu controls are hidden while the detail image is open.
- The existing close image remains as a transparent close control over the detail image.
- Escape or tapping outside the image closes the detail image.

Apply by extracting the patch ZIP into the root of the Gaming Platform project and replacing files when prompted.
