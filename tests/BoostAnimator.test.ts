import { stepTimer } from "scenerystack/axon";
import { Vector2 } from "scenerystack/dot";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SpacetimeDiagramModel } from "../src/spacetime/model/SpacetimeDiagramModel.js";
import { BoostAnimator } from "../src/spacetime/view/BoostAnimator.js";

const TARGET = 0.2;

describe("the boost animation", () => {
  let model: SpacetimeDiagramModel;
  let animator: BoostAnimator;

  beforeEach(() => {
    model = new SpacetimeDiagramModel();
    animator = new BoostAnimator(model);
    animator.animateTo(TARGET);
    stepTimer.emit(0.4);
  });

  afterEach(() => {
    animator.dispose();
    model.dispose();
  });

  it("slides β to the target", () => {
    const partWay = model.relativity.betaProperty.value;
    expect(partWay).toBeGreaterThan(TARGET);
    expect(partWay).toBeLessThan(model.relativity.betaProperty.initialValue);
    stepTimer.emit(2);
    expect(model.relativity.betaProperty.value).toBeCloseTo(TARGET, 12);
  });

  it("gives way to a velocity the user sets part way", () => {
    model.relativity.betaProperty.value = 0.99;
    stepTimer.emit(0.1);
    stepTimer.emit(2);
    expect(model.relativity.betaProperty.value).toBe(0.99);
  });

  it("stops when either event moves, because the target was computed from where they were", () => {
    for (const event of [model.eventA, model.eventB]) {
      animator.animateTo(-0.5);
      stepTimer.emit(0.4);
      const partWay = model.relativity.betaProperty.value;
      event.positionProperty.value = event.positionProperty.value.plus(new Vector2(0.1, 0));
      stepTimer.emit(2);
      expect(model.relativity.betaProperty.value).toBe(partWay);
      model.relativity.reset();
    }
  });

  it("can be started again after giving way", () => {
    model.relativity.betaProperty.value = 0.99;
    animator.animateTo(TARGET);
    stepTimer.emit(2);
    expect(model.relativity.betaProperty.value).toBeCloseTo(TARGET, 12);
  });
});
