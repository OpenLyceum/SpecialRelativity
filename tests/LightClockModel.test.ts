import { describe, expect, it } from "vitest";
import { LightClockModel } from "../src/light-clock/model/LightClockModel.js";

describe("LightClockModel", () => {
  it("restarts instead of winding the moving clock back when β changes", () => {
    const model = new LightClockModel();
    model.relativity.betaProperty.value = 0.5;
    model.timer.timeProperty.value = 40;
    expect(model.movingTickCountProperty.value).toBeGreaterThan(0);
    model.relativity.betaProperty.value = 0.9;
    expect(model.timer.timeProperty.value).toBe(0);
    expect(model.movingTickCountProperty.value).toBe(0);
    expect(model.restTickCountProperty.value).toBe(0);
    model.dispose();
  });

  it("restarts when the arm length changes", () => {
    const model = new LightClockModel();
    model.timer.timeProperty.value = 40;
    model.armLengthProperty.value = model.armLengthProperty.range.max;
    expect(model.timer.timeProperty.value).toBe(0);
    model.dispose();
  });

  it("never lets either tick count fall while the clock runs forward", () => {
    const model = new LightClockModel();
    model.relativity.betaProperty.value = 0.8;
    let rest = 0;
    let moving = 0;
    for (let frame = 0; frame < 2000; frame++) {
      model.stepForward(0.05);
      expect(model.restTickCountProperty.value).toBeGreaterThanOrEqual(rest);
      expect(model.movingTickCountProperty.value).toBeGreaterThanOrEqual(moving);
      rest = model.restTickCountProperty.value;
      moving = model.movingTickCountProperty.value;
    }
    expect(moving).toBeLessThan(rest);
    model.dispose();
  });
});
