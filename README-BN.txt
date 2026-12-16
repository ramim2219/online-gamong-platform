Snake Info Buttons Restore Patch

What this fixes:
- Restores the Snake-specific About, How to Play, Tips & Tricks, and Controls & Rules buttons inside the Snake game panel.
- Restores the corresponding image-based detail dialogs and close button.
- Keeps the existing UnifiedGamePlayer props and fullscreen integration compatible.
- Removes the stale Sort & Flow 3D publication test because that game was intentionally removed from the project.

Apply:
1. Extract this ZIP into the gaming-platform project root, overwriting files.
2. Open PowerShell in the project root.
3. Run: powershell -ExecutionPolicy Bypass -File .\APPLY-SNAKE-INFO-RESTORE.ps1
4. Run typecheck, lint, test, and build.
