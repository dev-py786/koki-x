import test from "node:test";
import assert from "node:assert/strict";
import {
  ENDING_ART,
  ENDING_CINE_START,
  ENDING_FRAME_FADE,
  ENDING_FRAME_HOLD,
  ENDING_FRAME_INTERVAL,
  ENDING_FRAME_VISIBLE,
  ENDING_TOTAL,
  endingFrameAlpha,
  endingFrameIndexAt,
  endingFrameStart,
} from "./endingArt";

test("each ending painting stays visible for the extra 0.2 seconds", () => {
  assert.equal(ENDING_FRAME_HOLD, 6.2);
  assert.ok(Math.abs(ENDING_FRAME_VISIBLE - 7.16) < 1e-9);
  assert.ok(Math.abs(ENDING_FRAME_INTERVAL - 7.4) < 1e-9);

  for (let index = 0; index < ENDING_ART.length; index += 1) {
    const start = endingFrameStart(index);
    assert.equal(endingFrameIndexAt(start), index);
    assert.equal(
      endingFrameAlpha(index, start + ENDING_FRAME_FADE + 6.1),
      1,
      `frame ${index + 1} should remain fully visible through the extended hold`,
    );
    if (index + 1 < ENDING_ART.length) {
      assert.ok(
        Math.abs(endingFrameStart(index + 1) - start - ENDING_FRAME_INTERVAL) < 1e-9,
        `frame ${index + 2} should start after the full interval`,
      );
    }
  }

  const expectedTotal =
    ENDING_CINE_START +
    (ENDING_ART.length - 1) * ENDING_FRAME_INTERVAL +
    ENDING_FRAME_VISIBLE +
    0.4;
  assert.ok(Math.abs(ENDING_TOTAL - expectedTotal) < 1e-9);
});
