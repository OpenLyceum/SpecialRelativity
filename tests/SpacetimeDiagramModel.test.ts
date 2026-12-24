import { Vector2 } from "scenerystack/dot";
import { describe, expect, it } from "vitest";
import { Separation } from "../src/common/model/lorentz.js";
import { type EventOrder, SpacetimeDiagramModel } from "../src/spacetime/model/SpacetimeDiagramModel.js";

const place = (model: SpacetimeDiagramModel, a: Vector2, b: Vector2): void => {
  model.eventA.positionProperty.value = a;
  model.eventB.positionProperty.value = b;
};

/** Every order the screen reports for the current pair as β sweeps across its range. */
const ordersAcrossFrames = (model: SpacetimeDiagramModel): Set<EventOrder> => {
  const orders = new Set<EventOrder>();
  for (const beta of [-0.99, -0.5, 0, 0.5, 0.99]) {
    model.relativity.betaProperty.value = beta;
    orders.add(model.eventOrderProperty.value);
  }
  model.relativity.betaProperty.value = 0;
  return orders;
};

describe("SpacetimeDiagramModel classification", () => {
  it("does not call two nearby events lightlike just because they are close", () => {
    const model = new SpacetimeDiagramModel();
    place(model, Vector2.ZERO, new Vector2(0.5, 0));
    expect(model.separationProperty.value).toBe(Separation.SPACELIKE);
    place(model, Vector2.ZERO, new Vector2(0, 0.6));
    expect(model.separationProperty.value).toBe(Separation.TIMELIKE);
    model.dispose();
  });

  it("marks a pair as only nearly lightlike when its interval is visibly not zero", () => {
    const model = new SpacetimeDiagramModel();
    place(model, new Vector2(-5, -5), new Vector2(5, 4.9));
    expect(model.separationProperty.value).toBe(Separation.LIGHTLIKE);
    expect(model.isNearlyLightlikeProperty.value).toBe(true);
    place(model, Vector2.ZERO, new Vector2(3, -3));
    expect(model.separationProperty.value).toBe(Separation.LIGHTLIKE);
    expect(model.isNearlyLightlikeProperty.value).toBe(false);
    place(model, Vector2.ZERO, new Vector2(3, 1));
    expect(model.isNearlyLightlikeProperty.value).toBe(false);
    model.dispose();
  });

  it("offers both boosts for some placements and neither for others", () => {
    const model = new SpacetimeDiagramModel();
    place(model, new Vector2(-2, 1), new Vector2(0.5, 3));
    expect(model.boostToBProperty.value).toBeCloseTo(1 / 6, 12);
    expect(model.boostToSimultaneityProperty.value).toBeCloseTo(0.8, 12);
    place(model, new Vector2(3, -2), new Vector2(3, 2));
    expect(model.boostToBProperty.value).toBeNull();
    expect(model.boostToSimultaneityProperty.value).toBeNull();
    model.dispose();
  });

  it("keeps the verdict, the order and the simultaneity button consistent over the whole diagram", () => {
    // Every readout comes from one classification: a pair whose order is called
    // agreed must show the same order at every β, and the make-simultaneous
    // button is offered exactly when the order is disputed.
    const model = new SpacetimeDiagramModel();
    const coordinates = [-5, -3.2, -1.05, -0.5, -0.05, 0, 0.05, 0.5, 1, 2.9, 5];
    const pairs = coordinates.flatMap((ax) =>
      [-2, 0, 0.5].flatMap((ay) =>
        coordinates.flatMap((bx) => coordinates.map((by) => [new Vector2(ax, ay), new Vector2(bx, by)] as const)),
      ),
    );
    for (const [a, b] of pairs) {
      place(model, a, b);
      const disputed = model.orderIsFrameDependentProperty.value;
      expect(model.boostToSimultaneityProperty.value !== null).toBe(disputed);
      if (!disputed) {
        expect(ordersAcrossFrames(model).size).toBe(1);
      }
    }
    model.dispose();
  });
});
