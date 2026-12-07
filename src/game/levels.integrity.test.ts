import test from "node:test";
import assert from "node:assert/strict";
import { LEVELS, MEMORIES } from "./levels";

test("every chapter has valid progression links and a reachable content graph", () => {
  assert.equal(LEVELS.length, 6);

  for (const [index, makeLevel] of LEVELS.entries()) {
    const level = makeLevel();
    const objects = level.objects;
    const objectIds = new Set(objects.map((object) => object.id));
    const unlockIds = new Set(objects.flatMap((object) => object.unlockId ? [object.unlockId] : []));
    const lockedIds = new Set([
      ...level.platforms.flatMap((platform) => platform.lockedBy ? [platform.lockedBy] : []),
      ...level.movingPlatforms.flatMap((platform) => platform.lockedBy ? [platform.lockedBy] : []),
    ]);

    assert.equal(objectIds.size, objects.length, `Chapter ${index + 1} has duplicate object IDs`);
    assert.ok(objectIds.has(level.mainPuzzleId), `Chapter ${index + 1} main puzzle is missing`);
    if (index < 5) {
      if (index < LEVELS.length - 1) {
      assert.equal(objects.filter((object) => object.kind === "exit").length, 1, `Chapter ${index + 1} must have one exit`);
    } else {
      assert.equal(objects.filter((object) => object.kind === "exit").length, 0, "Chapter 6 ends at the Sun Key, not a portal exit");
      assert.equal(objects.filter((object) => object.kind === "sunKey").length, 1, "Chapter 6 must have exactly one Sun Key");
    }
    } else {
      assert.equal(objects.filter((object) => object.kind === "exit").length, 0, "Chapter 6 transitions directly into the ending");
      assert.ok(objects.some((object) => object.kind === "sunKey"), "Chapter 6 must contain the final sun key");
    }

    for (const object of objects) {
      if (object.requiresPuzzle) {
        assert.ok(objectIds.has(object.requiresPuzzle), `${object.id} requires missing puzzle ${object.requiresPuzzle}`);
      }
      if (object.requiresMemory) {
        assert.ok(MEMORIES[object.requiresMemory], `${object.id} requires missing memory ${object.requiresMemory}`);
      }
      if (object.unlockId) {
        assert.ok(
          objectIds.has(object.unlockId) || lockedIds.has(object.unlockId),
          `${object.id} unlocks no object, platform, or moving platform: ${object.unlockId}`,
        );
      }
    }

    for (const lockedId of lockedIds) {
      assert.ok(
        objectIds.has(lockedId) || unlockIds.has(lockedId),
        `Chapter ${index + 1} has a locked route with no matching key object: ${lockedId}`,
      );
    }
  }
});
