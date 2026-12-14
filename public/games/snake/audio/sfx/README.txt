NEON CYBER JUNGLE — SNAKE
Original Game Sound Effects Pack

CONTENTS
- 18 original synthesized sound effects
- SFX-preview-all.wav: audition track in manifest order
- sound-manifest.json: filenames, descriptions, durations and suggested triggers
- audio/sfx/: individual game-ready WAV files

FORMAT
- WAV PCM 16-bit, 44,100 Hz, mono
- Short non-looping effects
- Original synthesized sounds; no commercial game audio or sampled music

SUGGESTED TRIGGERS
ui-click: menu buttons; game-start: new run; countdown-tick: countdown;
apple-eat: red apple; golden-apple: golden apple; ice-crystal: slow effect;
cyber-shield: shield; shrink-potion: shrink; double-score: double score;
combo-streak: combo milestone; level-up: level change; obstacle-warning:
hazard warning; teleport: portal; collision: collision; game-over: run ends;
snake-evolution: evolution; pause/resume: game state changes.

IMPLEMENTATION
Preload sounds before gameplay. Play each effect once, not in a loop.
Keep UI and countdown sounds quieter than reward sounds. Avoid overlapping
too many loud effects. Add a master SFX volume slider and mute option.
For frequent browser-game playback, Web Audio API buffers are recommended.
Test volume on mobile speakers and headphones.

All effects are newly synthesized for this game concept.
