# Last Wind — Game Quality & Release Plan

## Objective

Turn the current six-chapter *The Last Wind / آخرین کوک* game into a dependable, polished first release without expanding the campaign unnecessarily. Preserve the existing visual identity, Persian-first presentation, story, six chapters, and the bittersweet ending.

## Repository isolation

- This project is maintained only in `dev-py786/koki-l`.
- Starting source snapshot: `dev-py786/koki-e@6315de04dd5c3f9c3a47e694a47679fabb9679dc`.
- `koki2` and `koki-e` are reference-only and must never be modified by this work.
- Generated Capacitor web assets are not committed. They are recreated by `npx cap sync android`.
- Only referenced AI Studio background images are retained in the production asset directory; unused legacy images and prototype files are excluded from this clean copy.

## Work phases and acceptance criteria

### Phase 0 — Establish a clean, reproducible baseline
- [x] Import the game into this repository without generated Android web bundles.
- [x] Keep every asset referenced by the active game.
- [x] Add project documentation and a release QA checklist.
- [x] Confirm the working tree has no missing referenced assets using the automated asset-path check.

**Done when:** the repository is self-contained, the asset paths resolve, and the existing Android build workflow can build it from a clean checkout.

### Phase 1 — Save system and progression integrity (release blocker)
- [x] Version and validate save data while remaining compatible with existing saves.
- [x] Persist solved puzzles, opened mechanisms/bridges, collected pickups, and activated objects in the current chapter.
- [x] Restore chapter progress through the save parser and continuation path (unit-tested roundtrip; device force-close test remains in QA).
- [x] Persist pickup collection immediately so collected oil cannot respawn after a reload.
- [x] Ensure a save continues from the last safe checkpoint, not from an unsafe mid-air position.
- [x] Add automated tests for legacy saves, malformed saves, and chapter progress snapshots.

**Done when:** solving a puzzle, opening a bridge, collecting oil, saving at a checkpoint, force-closing the app, and continuing does not roll back any of that progress.

### Phase 2 — Automated quality gates
- [x] Run TypeScript type-checking on every pull request and push.
- [x] Run all unit tests in CI.
- [x] Build the web bundle in CI.
- [x] Build Android Debug and unsigned Release APKs in CI.
- [x] Preserve build logs and downloadable artifacts for failed/successful builds.
- [x] Add focused tests for save-state restoration and level data integrity (23 automated tests passed in CI).

**Done when:** every code change is automatically type-checked, tested, and compiled for Android.

### Phase 3 — Gameplay, level design, and difficulty
- [x] Review each chapter for a distinct gameplay identity, not only a new background and puzzle.
- [ ] Reduce the repeated “puzzle → oil gear → bridge → puzzle → memory → exit” rhythm.
- [ ] Improve environmental puzzle integration, especially in the observatory and final tower.
- [ ] Check jump distances, moving-platform timing, hazard warning windows, checkpoint placement, and oil availability.
- [ ] Make the final chapter combine skills learned earlier and build to a clear gameplay climax.
- [ ] Review optional rewards and score pacing without making mandatory progress depend on obscure secrets.
- [ ] Add clear but unobtrusive hints where a player can become stuck.

**Done when:** a full playthrough has a deliberate difficulty curve, no progression dead ends, and each chapter introduces or meaningfully evolves a mechanic.

### Phase 4 — UX, accessibility, and audiovisual polish
- [ ] Test touch controls on narrow, wide, and short screens; retain resize and placement controls.
- [ ] Ensure pause, resume, app-backgrounding, dialogs, and touch cancellation never leave a control stuck.
- [x] Add independent music and sound-effect volume controls.
- [x] Route the ending score through a dedicated music bus so the effects slider does not alter it and ambient-music suspension cannot cut it off.
- [ ] Review audio feedback for jumping, landing, hazards, interactions, puzzle success/failure, and chapter transitions.
- [ ] Review cutscene pacing, captions, skip/continue affordance, and audio transitions.
- [ ] Check contrast, readable text sizes, reduced-motion preference, and keyboard navigation.
- [ ] Avoid loading or rendering non-essential assets where possible.

**Done when:** the game remains understandable and controllable on supported screen sizes, and important actions have consistent visual/audio feedback.

### Phase 5 — Performance, Android lifecycle, and compatibility
- [ ] Verify no required image is silently missing at startup.
- [ ] Review image preloading and memory use on low-end Android devices.
- [ ] Test low/medium/high quality settings and device-pixel-ratio limits.
- [ ] Test app minimize/restore, screen lock, audio interruptions, and process recreation.
- [ ] Test portrait/landscape transitions and safe-area insets.
- [ ] Test Web and Android builds independently.

**Done when:** no critical crash, stuck input, lost save, missing core asset, or severe frame-time issue occurs in the target-device test matrix.

### Phase 6 — Release preparation
- [x] Set a proper product version and application metadata (`0.1.0` in the package and Android build).
- [ ] Verify app name, launcher icon, splash screen, orientation, and Android package ID.
- [ ] Configure a secure signing process for release builds; never commit signing keys or passwords.
- [ ] Generate and test a signed release APK/AAB.
- [ ] Prepare release notes and a concise player-facing description.
- [ ] Complete a full clean-install and upgrade-install smoke test.

**Done when:** a signed release can be installed, upgraded, played from start to finish, and its save survives app restarts.

## Prioritization

1. Data loss / progression bugs.
2. CI and reproducible builds.
3. Playability and level progression.
4. Controls, accessibility, and audio.
5. Performance and device compatibility.
6. Release packaging and store readiness.

## Execution log

### 2026-12-07
- Created the isolated `koki-l` project plan.
- Confirmed the destination repository was empty before initialization.
- Selected the latest reviewed six-chapter game snapshot from `koki-e`.
- Clean-copy strategy excludes generated Android web assets and unreferenced legacy AI Studio images/prototype files; referenced assets remain.
- Added backward-compatible versioned chapter saves, save roundtrip tests, and immediate persistence for pickups, solved objects, and safe returns.
- Added a CI pipeline for TypeScript, unit tests, static asset-reference validation, dependency security audit (High/Critical blocking), web build, and Android Debug/unsigned Release APKs.
- Removed the transitive `tar` High finding with a `8.1.4` override; the next CI audit reported zero vulnerabilities. Dependabot now checks npm, Gradle, and GitHub Actions weekly.
- Successful Android run `47770851417` built and uploaded a 17.8 MiB Debug APK and a 16.9 MiB unsigned Release APK.
- Added independent persisted music/SFX volume sliders and a chapter-by-chapter design review.
- Added WebView background/foreground audio suspension while preserving the separate cinematic music path; device lifecycle verification remains in QA.
- Set project and Android version metadata to `0.1.0`.
- Added a chapter progression-graph integrity test and completed CI validation of the expanded test suite.
- Successful final verification: GitHub Actions run 47772814441 on commit eb0cc9fd; all 23 tests passed and the asset scan found 114 valid public asset paths across 15 source files.
- Android artifacts from that run: Debug 17.76 MiB; Release unsigned 16.91 MiB.
- Added a dedicated cinematic music bus; the ending score is controlled by the music slider and is not muted when ambient gameplay music is suspended.
- The six-chapter design review is a static code audit; chapter geometry and hazard timing still require human playtesting before changes.
- Full Android device playthrough, force-close/resume test, screen-size matrix, and signed release remain open QA items.
