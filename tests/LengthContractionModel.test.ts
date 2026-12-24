import { describe, expect, it } from "vitest";
import { LengthContractionModel } from "../src/length-contraction/model/LengthContractionModel.js";
import { ObservationFrame } from "../src/length-contraction/model/ladderBarnGeometry.js";

describe("the slam buttons", () => {
  it("stop the clock at a slam with that door shut, in either frame", () => {
    const model = new LengthContractionModel();
    for (const frame of [ObservationFrame.BARN, ObservationFrame.LADDER]) {
      model.frameProperty.value = frame;
      model.goToSlam("entrance");
      expect(model.timer.isPlayingProperty.value).toBe(false);
      expect(model.doorStatesProperty.value.entranceClosed).toBe(true);
      model.goToSlam("exit");
      expect(model.doorStatesProperty.value.exitClosed).toBe(true);
    }
    model.dispose();
  });

  it("leave both doors open when the ladder is too long for the barn", () => {
    const model = new LengthContractionModel();
    model.betaProperty.value = 0.1;
    model.ladderLengthProperty.value = 8;
    expect(model.fitsInBarnFrameProperty.value).toBe(false);
    for (const frame of [ObservationFrame.BARN, ObservationFrame.LADDER]) {
      model.frameProperty.value = frame;
      for (const door of ["entrance", "exit"] as const) {
        model.goToSlam(door);
        expect(model.doorStatesProperty.value).toEqual({ entranceClosed: false, exitClosed: false });
      }
    }
    model.dispose();
  });
});

describe("the scene clock", () => {
  it("wraps round the pass, forwards and backwards", () => {
    const model = new LengthContractionModel();
    const half = model.sceneHalfWindowProperty.value;
    model.stepForward(half + 0.5);
    expect(model.sceneTimeProperty.value).toBeCloseTo(0.5 - half, 10);
    model.stepBackward(1);
    expect(model.sceneTimeProperty.value).toBeCloseTo(half - 0.5, 10);
    model.dispose();
  });

  it("stays inside the window when a setting shrinks it", () => {
    const model = new LengthContractionModel();
    model.betaProperty.value = 0.1;
    model.sceneTimeProperty.value = model.sceneHalfWindowProperty.value;
    model.betaProperty.value = 0.95;
    expect(model.sceneTimeProperty.value).toBeCloseTo(model.sceneHalfWindowProperty.value, 10);
    model.dispose();
  });
});
