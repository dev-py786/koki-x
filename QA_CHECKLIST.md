# Release QA checklist

## Save / progression
- [ ] Start a new game and reach a checkpoint.
- [ ] Collect oil, solve a puzzle, and unlock a bridge.
- [ ] Close/relaunch and continue; verify all progress remains.
- [ ] Verify a legacy save without level progress loads.
- [ ] Verify malformed save data is rejected safely.
- [ ] Restart a chapter and verify stale progress does not reappear.

## Gameplay
- [ ] Complete all six chapters.
- [ ] Test ladders, one-way platforms, springs, moving platforms, and exits.
- [ ] Check hazard warnings and collision fairness.
- [ ] Verify required puzzles and memories cannot be skipped.
- [ ] Confirm the Chapter 6 key triggers the complete ending.
- [ ] Check game-over, chapter restart, and checkpoint return.

## Touch / lifecycle
- [ ] Test move, jump, climb, interact, and pause on Android.
- [ ] Drag touch controls; restore the defaults.
- [ ] Minimize while a touch is held, then restore.
- [ ] Test screen lock, app backgrounding, and audio interruption.
- [ ] While playing and during the ending, background/restore the app and verify audio suspends/resumes correctly.
- [ ] Change music and sound-effect volumes separately; verify both persist after restart.
- [ ] Check short/wide landscape aspect ratios and safe areas.

## Visuals / audio
- [ ] Check core sprites, chapter backgrounds, and all ending images.
- [ ] Test low/medium/high graphics settings.
- [ ] Verify mute/music preferences persist.
- [ ] Check chapter intro, memory, puzzle, game-over, and ending overlays.
- [ ] Check reduced-motion preference.

## Release build
- [ ] Run lint, tests, and web build from a clean checkout.
- [ ] Build and install the Android Debug APK.
- [ ] Build and install a signed Release APK/AAB.
- [ ] Test clean install and upgrade install.
