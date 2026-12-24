/**
 * dopplerGeometry.ts
 *
 * Pure geometry for a light source flying past a stationary observer.
 *
 * ── Retarded, not current, position ───────────────────────────────────────────
 * The light arriving at the observer *now* left the source some time ago, from
 * wherever the source was then. Every quantity here is therefore computed from
 * the **retarded** emission event, found by solving
 *
 *     |observer − source(t_e)| = c · (t − t_e)
 *
 * for t_e. This is not a refinement — it is the difference between right and
 * wrong. Using the source's current position instead would put the "transverse"
 * moment in the wrong place and would not reproduce the transverse redshift by γ,
 * which is the one result on this screen that has no classical counterpart.
 *
 * Geometry: the source travels along the x axis and the observer sits somewhere
 * off it, so the received direction sweeps smoothly from head-on through
 * perpendicular to straight away. The observer's position is a free parameter
 * rather than a constant: moving it changes *when* the transverse moment happens
 * and how sharply the shift swings through it, and that is a thing worth being
 * able to try.
 */

import { Vector2 } from "scenerystack/dot";
import { bolometricBeaming, dopplerFactor, gammaOf, sanitizeBeta } from "../../common/model/lorentz.js";

/**
 * Where the source is at t = 0: the far end of the track, so the fly-by starts by
 * approaching. A source that began beside the observer could only ever recede.
 *
 * The source does not come into being there. It has been flying inertially
 * forever, and t = 0 is only the moment it reaches the visible track. That is what
 * the retarded solve below assumes — the light reaching the observer at t = 0 left
 * the source well before then, from off the track — and so {@link wavefrontsAt}
 * also draws the fronts emitted before t = 0, so the picture and the readouts
 * describe the same source.
 * @internal Exported for unit tests; not part of the application API.
 */
export const startPosition = (beta: number, halfTrack: number): number => (beta < 0 ? halfTrack : -halfTrack);

/** Source position along the x axis at lab time `time`, in light-seconds. */
export const sourcePositionAt = (time: number, beta: number, halfTrack: number): number =>
  startPosition(beta, halfTrack) + sanitizeBeta(beta) * time;

/**
 * How long one crossing of the track takes; Infinity for a stationary source.
 * @internal Exported for unit tests; not part of the application API.
 */
export const traverseDuration = (beta: number, halfTrack: number): number => {
  const speed = Math.abs(sanitizeBeta(beta));
  return speed === 0 ? Number.POSITIVE_INFINITY : (2 * halfTrack) / speed;
};

/**
 * How long a whole fly-by lasts: until the source has crossed the track *and* the
 * observer has received the light it emitted `margin` past them. That light is still
 * in transit when the source passes, so for an observer far off the track, or near its
 * far end, it arrives well after the source has run off the end.
 */
export const flyByDuration = (beta: number, halfTrack: number, observer: Vector2, margin: number): number => {
  const b = sanitizeBeta(beta);
  if (b === 0) {
    return Number.POSITIVE_INFINITY;
  }
  // Distance flown from the start of the track to `margin` beyond the observer.
  const flown = halfTrack + Math.sign(b) * observer.x + margin;
  const arrival = flown / Math.abs(b) + Math.hypot(margin, observer.y);
  return Math.max(traverseDuration(b, halfTrack), arrival);
};

/**
 * Lab time at which the light now reaching the observer was emitted.
 *
 * Solving |observer − source(t_e)| = t − t_e for t_e gives a quadratic whose
 * discriminant simplifies to (x_now − x_obs)² + y_obs²/γ² — manifestly
 * non-negative, so the retarded solution always exists. The smaller root is the
 * physical one: the larger corresponds to light that would have to arrive before
 * it was emitted.
 * @internal Exported for unit tests; not part of the application API.
 */
export const retardedEmissionTime = (time: number, beta: number, halfTrack: number, observer: Vector2): number => {
  const b = sanitizeBeta(beta);
  const start = startPosition(b, halfTrack);
  const oneMinusBetaSquared = 1 - b * b;
  const currentX = start + b * time;
  const offset = currentX - observer.x;
  const discriminant = offset * offset + (observer.y * observer.y) / gammaOf(b) ** 2;
  return ((start - observer.x) * b + time - Math.sqrt(discriminant)) / oneMinusBetaSquared;
};

export type ReceivedSignal = {
  /** Where the source was when it emitted the light arriving now, in light-seconds. */
  readonly emissionX: number;
  /** Lab time of that emission, in seconds. */
  readonly emissionTime: number;
  /** Distance that light travelled, in light-seconds. */
  readonly travelDistance: number;
  /**
   * Cosine of the angle between the source's velocity and the received ray, whichever
   * way the source flies. A source at rest has no velocity to measure from, and the
   * +x direction stands in for it.
   */
  readonly cosTheta: number;
  /** That angle itself, in radians, from 0 (head-on) through π/2 to π (receding). */
  readonly theta: number;
  /** Doppler factor D: observed frequency ÷ emitted frequency. */
  readonly doppler: number;
  /** Observed wavelength in nanometres, λ₀/D. */
  readonly observedWavelength: number;
  /** Brightness relative to the same source at rest, D⁴ (see {@link bolometricBeaming}). */
  readonly relativeBrightness: number;
};

/** Everything the observer measures about the light reaching them at `time`. */
export const receivedSignal = (
  time: number,
  beta: number,
  halfTrack: number,
  observer: Vector2,
  emittedWavelength: number,
): ReceivedSignal => {
  const b = sanitizeBeta(beta);
  const emissionTime = retardedEmissionTime(time, b, halfTrack, observer);
  const emissionX = sourcePositionAt(emissionTime, b, halfTrack);
  const travelDistance = Math.max(time - emissionTime, Number.EPSILON);

  // The received ray runs from (emissionX, 0) to the observer; its component
  // along the +x axis is (x_obs − emissionX)/R. Using the signed β with this
  // signed cosine means one formula covers both directions of travel.
  const cosToXAxis = Math.max(-1, Math.min(1, (observer.x - emissionX) / travelDistance));
  const doppler = dopplerFactor(b, cosToXAxis);

  // The angle reported is from the *velocity*, which points along −x when β < 0.
  const cosTheta = b < 0 ? -cosToXAxis : cosToXAxis;

  return {
    emissionX,
    emissionTime,
    travelDistance,
    cosTheta,
    theta: Math.acos(cosTheta),
    doppler,
    observedWavelength: emittedWavelength / doppler,
    relativeBrightness: bolometricBeaming(b, cosToXAxis),
  };
};

/** What the light arriving now says about the source's motion. */
export const DopplerPhase = {
  AT_REST: "atRest",
  APPROACHING_BLUESHIFTED: "approachingBlueshifted",
  /** Still approaching, but slowly enough along the ray that time dilation wins. */
  APPROACHING_REDSHIFTED: "approachingRedshifted",
  TRANSVERSE: "transverse",
  RECEDING: "receding",
} as const;

export type DopplerPhase = (typeof DopplerPhase)[keyof typeof DopplerPhase];

/**
 * Classify a received signal. Approach or recession comes from the angle, and the
 * direction of the shift from D: the two are separate questions, because D falls below
 * 1 at cos θ = (1 − 1/γ)/β, before the source has stopped approaching.
 *
 * `transverseBand` is the half-width in cos θ of the band called transverse. It is cut
 * back to that crossover at low speed, so the band never contains blueshifted light.
 */
export const dopplerPhase = (signal: ReceivedSignal, beta: number, transverseBand: number): DopplerPhase => {
  const speed = Math.abs(sanitizeBeta(beta));
  if (speed === 0) {
    return DopplerPhase.AT_REST;
  }
  const crossover = (1 - 1 / gammaOf(speed)) / speed;
  const band = Math.min(transverseBand, crossover);
  if (signal.cosTheta < -band) {
    return DopplerPhase.RECEDING;
  }
  if (signal.cosTheta <= band) {
    return DopplerPhase.TRANSVERSE;
  }
  return signal.doppler >= 1 ? DopplerPhase.APPROACHING_BLUESHIFTED : DopplerPhase.APPROACHING_REDSHIFTED;
};

export type Wavefront = {
  /** Where the front was emitted, along the x axis, in light-seconds. */
  readonly x: number;
  /** Its present radius, in light-seconds — simply its age, since c = 1. */
  readonly radius: number;
};

/**
 * The expanding wavefronts visible at lab time `time`.
 *
 * `restEmissionRate` is the source's own rate, in fronts per second of proper time.
 * Its clock runs slow in the lab, so the fronts leave there at restEmissionRate/γ;
 * with that factor the observer meets them at exactly D times the rest rate.
 *
 * Derived from the emission schedule rather than accumulated in a list: front k
 * left at t = k·γ/restEmissionRate from wherever the source was then, and has been expanding at
 * c ever since. k runs negative too: the source was emitting before it reached the
 * track (see {@link startPosition}), so the field is already full at t = 0. Nothing is
 * stored between frames, so nothing can drift, and stepping the clock backwards works
 * without a history buffer.
 */
export const wavefrontsAt = (
  time: number,
  beta: number,
  halfTrack: number,
  restEmissionRate: number,
  maxAge: number,
): Wavefront[] => {
  const emissionRate = restEmissionRate / gammaOf(beta);
  const fronts: Wavefront[] = [];
  const newest = Math.floor(time * emissionRate);
  const oldest = Math.ceil((time - maxAge) * emissionRate);
  for (let index = oldest; index <= newest; index++) {
    const emittedAt = index / emissionRate;
    fronts.push({
      x: sourcePositionAt(emittedAt, beta, halfTrack),
      radius: time - emittedAt,
    });
  }
  return fronts;
};

/**
 * The relativistic beaming lobe: how bright the source appears in each direction,
 * as a polar curve normalised so its peak has radius 1.
 *
 * A source that radiates evenly in its own frame does not look even from outside.
 * The forward peak sharpens as β → 1 — this is why a relativistic jet pointed at
 * you outshines an identical one pointed away by orders of magnitude.
 *
 * @returns points on the unit-peak lobe, in (x, y) with +x along the lab x axis
 */
export const beamingLobe = (beta: number, samples: number): Vector2[] => {
  const b = sanitizeBeta(beta);
  // The peak always sits along the direction of travel, so its height is the
  // head-on value for the *magnitude* of β regardless of which way it points.
  const peak = bolometricBeaming(Math.abs(b), 1);
  const points: Vector2[] = [];
  for (let index = 0; index <= samples; index++) {
    const angle = (2 * Math.PI * index) / samples;
    const radius = bolometricBeaming(b, Math.cos(angle)) / peak;
    points.push(new Vector2(radius * Math.cos(angle), radius * Math.sin(angle)));
  }
  return points;
};
