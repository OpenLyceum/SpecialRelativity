import { Range, type Vector2 } from "scenerystack/dot";
import { describe, expect, it } from "vitest";
import { primedAxisEnd } from "../src/common/view/primedAxisLabels.js";

/** The windows of the Spacetime Diagram, Length Contraction and Twin Paradox diagrams. */
const WINDOWS = [
  { x: new Range(-5, 5), ct: new Range(-5, 5) },
  { x: new Range(-5.5, 5.5), ct: new Range(-4.5, 4.5) },
  { x: new Range(-5, 5), ct: new Range(0, 9) },
];

const isOnFrame = (point: Vector2, x: Range, ct: Range): boolean => {
  const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-9;
  const onSide = (near(point.x, x.min) || near(point.x, x.max)) && ct.contains(point.y);
  const onTopOrBottom = (near(point.y, ct.min) || near(point.y, ct.max)) && x.contains(point.x);
  return onSide || onTopOrBottom;
};

describe("the labelled end of a primed axis", () => {
  it("is on the axis, on the frame, and well away from the origin", () => {
    for (const { x, ct } of WINDOWS) {
      for (const beta of [-0.99, -0.75, -0.3, 0, 0.3, 0.75, 0.85, 0.95, 0.99]) {
        const time = primedAxisEnd("time", beta, x, ct).exit;
        const space = primedAxisEnd("space", beta, x, ct).exit;
        // The ct′ axis is x = β·ct and the x′ axis is ct = β·x.
        expect(time.x).toBeCloseTo(beta * time.y, 10);
        expect(space.y).toBeCloseTo(beta * space.x, 10);
        for (const exit of [time, space]) {
          expect(isOnFrame(exit, x, ct)).toBe(true);
          expect(exit.magnitude).toBeGreaterThan(1);
        }
      }
    }
  });

  it("puts the label on the side of the axis away from the light cone", () => {
    for (const { x, ct } of WINDOWS) {
      for (const beta of [-0.95, -0.3, 0.3, 0.95]) {
        for (const axis of ["time", "space"] as const) {
          const { exit, outward, awayFromCone } = primedAxisEnd(axis, beta, x, ct);
          expect(outward.dot(awayFromCone)).toBeCloseTo(0, 12);
          const distanceToCone = (point: Vector2): number => Math.abs(Math.abs(point.x) - Math.abs(point.y));
          expect(distanceToCone(exit.plus(awayFromCone.timesScalar(0.1)))).toBeGreaterThan(distanceToCone(exit));
        }
      }
    }
  });
});
