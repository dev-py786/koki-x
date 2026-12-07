# Level Design Review — Last Wind

This review is based on the current level definitions in `src/game/levels.ts`. It is a code/data audit, not a substitute for completing all six chapters on a real phone.

## Campaign shape

The campaign already has meaningful variety in its puzzle language and hazards:

| Chapter | Core puzzle pair | Signature hazards | Current design role |
|---|---|---|---|
| 1 — Silent Workshop | 3-gear lock, pipes | steam vent, floor spikes | Teach movement, energy, oil, and interaction without enemy pressure |
| 2 — Frozen Alley | potion ordering, matching crests | two drones, two icicles, steam, spikes | Introduce ranged threat and falling hazards |
| 3 — Steam Foundry | valve/light grid, 4-gear lock | drones, two steam vents, pendulum | Teach timing and machinery synchronization |
| 4 — Observatory of Mirrors | light path, echo sequence | drones, pendulum, icicle, steam | Shift emphasis to observation, light, and memory |
| 5 — Chamber of Pulse | ice/light grid, pulse timing | two pendulums, drones, icicle, steam | Build pressure and timing before the finale |
| 6 — Heart of the Sun | mirror symmetry | drones, two pendulums, icicle, steam; vertical tower | Finale: tall traversal and culmination of prior hazards |

Chapter 6 is structurally distinct: it is taller, has no ladders, uses three moving platforms and finishes at the Sun Key. The campaign also has eleven puzzle implementations across the six chapters.

## Main risk: repetition of the traversal loop

Chapters 1–5 commonly follow a recognizable sequence:

1. Traverse to a first puzzle.
2. Find/use oil on a dry gear to open a bridge or lift.
3. Reach a second puzzle.
4. Collect the chapter memory and unlock the exit.

This creates reliable pacing and makes the game easy to understand, but if the distances, obstacles, and puzzle placements do not meaningfully change the player's decisions, the campaign can feel like the same template with new art.

The solution is not simply to add more hazards. Each chapter should ask the player to use a different skill in the *platforming space*, not only inside a modal puzzle.

## Chapter-by-chapter improvement targets

### 1. Silent Workshop
**Preserve:** The low-pressure introduction and the gradual introduction of oil, checkpoints, a dry gear, and two simple mechanisms.

**Improve:** Make each new control or system appear in a safe, readable context before it becomes mandatory. Do not add enemies here. Use one optional high route or reward to teach exploration without making the main path harder to read.

### 2. Frozen Alley
**Preserve:** The first appearance of drones and icicles.

**Improve:** Ensure the first drone is encountered separately from an icicle or steam cycle. Give the player a clean visual/audio warning before the projectile or falling hazard becomes dangerous. Later encounters can combine threats once the player has learned each one.

### 3. Steam Foundry
**Preserve:** The machinery and timed steam identity.

**Improve:** Make at least one traversal decision depend on observing a steam cycle or moving platform. Avoid placing every timing challenge inside a puzzle window; let the environment itself carry the chapter identity.

### 4. Observatory of Mirrors
**Preserve:** The light-path and echo puzzle pair.

**Improve:** This is the strongest candidate for one environmental puzzle. Let a visible beam, mirror, or lens in the level demonstrate the result of the modal puzzle, or make the player align a small number of physical reflectors in-world. Keep the existing puzzle as the logic core; the environmental action should make the solution feel connected to the room.

### 5. Chamber of Pulse
**Preserve:** The pulse-timing puzzle and the more demanding hazard mix.

**Improve:** Introduce one short rhythm/timing traversal beat that echoes the pulse dial without creating a long precision gauntlet. Keep a checkpoint before it, and make the safe timing window visually obvious.

### 6. Heart of the Sun
**Preserve:** The vertical tower, final mirror puzzle, and Sun Key reveal.

**Improve:** Make the tower feel like a final exam of previously learned skills: one readable moving-platform segment, one steam/pendulum timing segment, and one final climb that demands clean jumping. Avoid adding another detached puzzle modal after the mirror. The key pickup and cinematic ending should remain the emotional payoff.

## Global design rules for the next iteration

- One new or meaningfully evolved gameplay idea per chapter is more valuable than simply adding enemies.
- Every lethal hazard needs a readable warning and a fair recovery/checkpoint position.
- Required oil must be available before every mandatory oil-consuming mechanism.
- Optional exploration rewards must not gate campaign completion.
- A player should not need frame-perfect jumps on touch controls.
- Keep the end sequence uninterrupted and protect the emotional reveal from extra UI or score popups.

## Work order

1. Complete save/progression and automated asset/build checks first.
2. Play-test Chapters 1–2 on a phone and tune controls/hazard warning windows.
3. Prototype one environmental puzzle in Chapter 4 without removing the existing puzzle.
4. Prototype one pulse-themed traversal beat in Chapter 5.
5. Tune Chapter 6's tower only after the earlier skill curve is verified.
6. Do not change platform coordinates or hazard timings solely from static code inspection; verify each change in a playable build.

## Evidence still required

- [ ] A full human playthrough on Android, from new game to the final cinematic.
- [ ] A separate resume test after force-closing the app in each chapter.
- [ ] Tests on a short-screen phone and a wide-screen phone/tablet.
- [ ] Confirmation that no required oil or checkpoint can be missed in a mandatory route.
