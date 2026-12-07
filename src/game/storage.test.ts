import test from "node:test";
import assert from "node:assert/strict";
import { captureLevelProgress, parseSave, restoreLevelProgress } from "./storage";

test("parseSave keeps legacy saves loadable and normalizes their fields", () => {
  const legacy = parseSave(JSON.stringify({
    run: { chapter: 2, score: 1250, oil: 2, lives: 3, memories: [1, 2, 2, 9] },
    checkpoint: { x: 1400, y: 520 },
  }));

  assert.ok(legacy);
  assert.equal(legacy.schemaVersion, 2);
  assert.deepEqual(legacy.run.memories, [1, 2]);
  assert.equal(legacy.levelProgress, undefined);
  assert.deepEqual(legacy.checkpoint, { x: 1400, y: 520 });
});

test("parseSave restores a versioned chapter progress snapshot", () => {
  const parsed = parseSave(JSON.stringify({
    schemaVersion: 2,
    run: { chapter: 1, score: 900, oil: 1, lives: 2, memories: [1, 2] },
    checkpoint: { x: 700, y: 500 },
    levelProgress: {
      chapter: 1,
      solvedIds: ["ch2-p2"],
      unlockedIds: ["ch2-exit", "ch2-bridge"],
      solvedObjectIds: ["ch2-p2", "ch2-dry"],
      collectedIds: ["ch2-oil-1"],
      activatedIds: [],
    },
  }));

  assert.deepEqual(parsed?.levelProgress, {
    chapter: 1,
    solvedIds: ["ch2-p2"],
    unlockedIds: ["ch2-bridge", "ch2-exit"],
    solvedObjectIds: ["ch2-dry", "ch2-p2"],
    collectedIds: ["ch2-oil-1"],
    activatedIds: [],
  });
});

test("parseSave safely rejects corrupt coordinates, chapter indexes, and malformed JSON", () => {
  assert.equal(parseSave("{not-json"), null);
  assert.equal(parseSave(JSON.stringify({
    run: { chapter: 99, score: 0, oil: 0, lives: 3, memories: [] },
    checkpoint: { x: 10, y: 10 },
  })), null);
  assert.equal(parseSave(JSON.stringify({
    run: { chapter: 0, score: 0, oil: 0, lives: 3, memories: [] },
    checkpoint: { x: Number.NaN, y: 10 },
  })), null);
  assert.equal(parseSave(null), null);
});

test("captureLevelProgress records solved, opened, collected, and activated objects", () => {
  const snapshot = captureLevelProgress(
    2,
    [
      { id: "puzzle-a", solved: true },
      { id: "oil-a", collected: true },
      { id: "robot-a", activated: true },
      { id: "untouched" },
    ],
    ["puzzle-a"],
    ["bridge-a"],
  );

  assert.deepEqual(snapshot, {
    chapter: 2,
    solvedIds: ["puzzle-a"],
    unlockedIds: ["bridge-a"],
    solvedObjectIds: ["puzzle-a"],
    collectedIds: ["oil-a"],
    activatedIds: ["robot-a"],
  });
});

test("progress for a different chapter is ignored to avoid cross-chapter unlocks", () => {
  const parsed = parseSave(JSON.stringify({
    run: { chapter: 2, score: 100, oil: 1, lives: 3, memories: [] },
    checkpoint: { x: 1000, y: 500 },
    levelProgress: {
      chapter: 1,
      solvedIds: ["old-puzzle"],
      unlockedIds: ["old-bridge"],
    },
  }));
  assert.equal(parsed?.levelProgress, undefined);
});

test("restoreLevelProgress reapplies solved puzzles, opened bridges, pickups, and activated objects", () => {
  const puzzle: { id: string; unlockId: string; solved?: boolean } = { id: "puzzle-a", unlockId: "exit-a" };
  const gear: { id: string; unlockId: string; solved?: boolean } = { id: "gear-a", unlockId: "bridge-a" };
  const oil: { id: string; collected?: boolean } = { id: "oil-a" };
  const robot: { id: string; activated?: boolean } = { id: "robot-a" };
  const objects = [puzzle, gear, oil, robot];
  const solvedIds = new Set<string>();
  const unlockedIds = new Set<string>();

  restoreLevelProgress({
    chapter: 3,
    solvedIds: ["puzzle-a"],
    unlockedIds: ["exit-a"],
    solvedObjectIds: ["gear-a"],
    collectedIds: ["oil-a"],
    activatedIds: ["robot-a"],
  }, 3, objects, solvedIds, unlockedIds);

  assert.equal(puzzle.solved, true);
  assert.equal(gear.solved, true);
  assert.equal(oil.collected, true);
  assert.equal(robot.activated, true);
  assert.deepEqual([...solvedIds], ["puzzle-a"]);
  assert.deepEqual([...unlockedIds].sort(), ["bridge-a", "exit-a"]);
});

test("restoreLevelProgress ignores snapshots belonging to another chapter", () => {
  const puzzle: { id: string; solved?: boolean } = { id: "old-puzzle" };
  const solvedIds = new Set<string>();
  const unlockedIds = new Set<string>();
  restoreLevelProgress({
    chapter: 1,
    solvedIds: ["old-puzzle"],
    unlockedIds: ["old-gate"],
    solvedObjectIds: ["old-puzzle"],
    collectedIds: [],
    activatedIds: [],
  }, 2, [puzzle], solvedIds, unlockedIds);
  assert.equal(puzzle.solved, undefined);
  assert.equal(solvedIds.size, 0);
  assert.equal(unlockedIds.size, 0);
});


test("save roundtrip restores the complete chapter snapshot at the safe checkpoint", () => {
  const before = [
    { id: "puzzle-a", unlockId: "exit-a", solved: true },
    { id: "gear-a", unlockId: "bridge-a", solved: true },
    { id: "oil-a", collected: true },
    { id: "robot-a", activated: true },
  ];
  const progress = captureLevelProgress(4, before, ["puzzle-a"], ["bridge-a", "exit-a"]);
  const encoded = JSON.stringify({
    schemaVersion: 2,
    run: { chapter: 4, score: 3200, oil: 1, lives: 2, memories: [1, 2, 3, 4] },
    checkpoint: { x: 2495, y: 440 },
    levelProgress: progress,
  });
  const save = parseSave(encoded);
  assert.ok(save);
  assert.deepEqual(save.checkpoint, { x: 2495, y: 440 });
  assert.deepEqual(save.levelProgress, progress);

  const after: Array<{
    id: string;
    unlockId?: string;
    solved?: boolean;
    collected?: boolean;
    activated?: boolean;
  }> = [
    { id: "puzzle-a", unlockId: "exit-a" },
    { id: "gear-a", unlockId: "bridge-a" },
    { id: "oil-a" },
    { id: "robot-a" },
  ];
  const solvedIds = new Set<string>();
  const unlockedIds = new Set<string>();
  restoreLevelProgress(save.levelProgress, save.run.chapter, after, solvedIds, unlockedIds);

  assert.deepEqual(after.map((item) => ({
    solved: item.solved ?? false,
    collected: item.collected ?? false,
    activated: item.activated ?? false,
  })), [
    { solved: true, collected: false, activated: false },
    { solved: true, collected: false, activated: false },
    { solved: false, collected: true, activated: false },
    { solved: false, collected: false, activated: true },
  ]);
  assert.deepEqual(save.checkpoint, { x: 2495, y: 440 });
  assert.deepEqual([...solvedIds], ["puzzle-a"]);
  assert.deepEqual([...unlockedIds].sort(), ["bridge-a", "exit-a"]);
});
