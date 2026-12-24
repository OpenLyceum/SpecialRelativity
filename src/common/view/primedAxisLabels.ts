/**
 * primedAxisLabels.ts
 *
 * Where the labels of the sheared axes go: beside each axis, just inside the point
 * where it leaves the diagram. That point is on the top or right edge only for some
 * speeds and some coordinate ranges, so it has to be found rather than assumed.
 */

import { type Range, Vector2 } from "scenerystack/dot";

/** Shortest visible stretch of an axis, in light-seconds, worth labelling. */
const MIN_LABELLED_LENGTH = 1;

/** Where the ray from the origin along `direction` leaves the window, in model coordinates. */
const rayExit = (direction: Vector2, xRange: Range, ctRange: Range): Vector2 => {
  const reachAlong = (component: number, range: Range): number => {
    if (component === 0) {
      return Number.POSITIVE_INFINITY;
    }
    return (component > 0 ? range.max : range.min) / component;
  };
  return direction.timesScalar(Math.min(reachAlong(direction.x, xRange), reachAlong(direction.y, ctRange)));
};

export type PrimedAxisEnd = {
  /** Where the axis leaves the window, in model coordinates. */
  readonly exit: Vector2;
  /** Unit vector along the axis towards {@link exit}, in model coordinates. */
  readonly outward: Vector2;
  /** Unit normal to the axis on the side away from the light cone, in model coordinates. */
  readonly awayFromCone: Vector2;
};

/**
 * The end of a primed axis to label: the positive one, unless the window cuts it off
 * almost at once, as it does to x′ when ct < 0 is not shown and β < 0.
 */
export const primedAxisEnd = (axis: "space" | "time", beta: number, xRange: Range, ctRange: Range): PrimedAxisEnd => {
  const direction = axis === "time" ? new Vector2(beta, 1) : new Vector2(1, beta);
  const positiveExit = rayExit(direction, xRange, ctRange);
  const sign = positiveExit.magnitude >= MIN_LABELLED_LENGTH ? 1 : -1;
  const outward = direction.timesScalar(sign).normalized();

  // The two axes close on the light cone from either side, so "away from the cone" is
  // a quarter turn one way for ct′ and the other way for x′, and both swap with β.
  const turn = (axis === "time" ? 1 : -1) * (beta < 0 ? -1 : 1);
  return {
    exit: sign === 1 ? positiveExit : rayExit(direction.negated(), xRange, ctRange),
    outward,
    awayFromCone: new Vector2(-turn * outward.y, turn * outward.x),
  };
};
