/**
 * SpecialRelativityConstants.ts
 *
 * Central repository for every named numeric constant used across the
 * simulation. Bare numbers that carry semantic meaning (sizes, margins,
 * physics defaults, ranges) belong here rather than inline in model or view
 * code, so they are named, documented, and changed in one place.
 *
 * Conventions
 * ───────────
 *  - Physics / model values use **natural units, c = 1**: distances in
 *    light-seconds (ls), times in seconds, so `ct` is also in light-seconds.
 *    See src/common/model/lorentz.ts for the full convention.
 *  - Layout / chrome values are in screen pixels.
 *  - Colour strings live in SpecialRelativityColors.ts, not here.
 *  - Constants are grouped into `as const` objects by topic rather than listed
 *    flat, because four screens' worth of names is more than one flat list keeps
 *    legible. This grouped layout is a documented variation on the fleet
 *    convention (see AGENTS.md); the file still lives at src/ root.
 */

import { TimeSpeed } from "scenerystack/scenery-phet";
import SpecialRelativityNamespace from "./SpecialRelativityNamespace.js";

// ── Layout / chrome (screen pixels) ───────────────────────────────────────────

/** Margin between the screen edge and edge-anchored controls (e.g. Reset All). */
export const SCREEN_VIEW_MARGIN = 20;

/** Corner radius shared by control panels and dialogs. */
export const PANEL_CORNER_RADIUS = 6;

/** Fonts used across panels and diagrams. */
export const FONTS = {
  TICK_LABEL: "11px sans-serif",
  DIAGRAM_TITLE: "bold 13px sans-serif",
  AXIS_LABEL: "italic 13px sans-serif",
  EVENT_LABEL: "bold 13px sans-serif",
  READOUT: "13px sans-serif",
  READOUT_VALUE: "bold 13px sans-serif",
  CONTROL_TITLE: "13px sans-serif",
  SECTION_HEADER: "bold 14px sans-serif",
} as const;

// ── Minkowski diagram geometry ────────────────────────────────────────────────

/**
 * The spacetime diagram's drawing area, in screen pixels, and the coordinate
 * range it shows.
 *
 * **Only the width is given.** A light ray must render at exactly 45°, which
 * requires the same number of pixels per light-second on both axes, so
 * MinkowskiDiagramNode *derives* its view height from this width and the ratio of
 * the coordinate ranges. Making the height a second independent constant would
 * invite the two to drift apart and silently tilt the light cone.
 */
export const DIAGRAM = {
  VIEW_WIDTH: 480,
  LEFT_PADDING: 46,
  RIGHT_PADDING: 18,
  TOP_PADDING: 24,
  BOTTOM_PADDING: 34,

  /**
   * Half-width of the coordinate range shown, in light-seconds: the diagram spans
   * x, ct ∈ [−5, +5]. Chosen so light rays run corner to corner and the default
   * events sit comfortably inside the frame.
   */
  HALF_EXTENT: 5,

  /** Roughly how many gridlines/ticks to aim for per axis. */
  TARGET_DIVISIONS: 5,

  /** Samples per invariant-hyperbola branch. */
  HYPERBOLA_SAMPLES: 65,

  /**
   * Largest rapidity ever swept when sampling a hyperbola branch. The limit is set
   * per curve by `hyperbolaRapidityLimit`, because a curve with a small |s²| needs a
   * larger rapidity to leave the frame; this only bounds it as |s²| → 0, and is
   * enough for every curve whose vertex is more than 0.0005 ls from the origin.
   */
  HYPERBOLA_RAPIDITY_CAP: 10,

  /** Number of primed gridlines drawn on each side of each primed axis. */
  PRIMED_GRID_LINES: 4,

  /** Spacing between primed gridlines, in light-seconds of primed coordinate. */
  PRIMED_GRID_SPACING: 1,
} as const;

/**
 * Half-width, in light-seconds, of the band around the light cone that reads as
 * "lightlike": a pair is lightlike when ||Δx| − |Δct|| is at most this.
 *
 * Exact lightlike separation has measure zero, so a user dragging with a mouse
 * would never once see that classification without a tolerance. The band is in
 * light-seconds, not s², so it is the same width on the diagram near the origin
 * and far from it — see `separationOf` in `lorentz.ts`.
 */
export const LIGHTLIKE_TOLERANCE = 0.1;

/**
 * Largest |s²|, in ls², that the readouts show as 0.00. A pair in the lightlike band
 * with a larger |s²| is labelled as only approximately lightlike.
 */
export const LIGHTLIKE_INTERVAL_TOLERANCE = 0.005;

/** Draggable spacetime-event markers. */
export const EVENT = {
  RADIUS: 8,
  LABEL_OFFSET: 14,
  DRAG_SPEED: 200,
  SHIFT_DRAG_SPEED: 60,
} as const;

// ── Light Clock screen ────────────────────────────────────────────────────────

export const LIGHT_CLOCK = {
  /**
   * Distance between the mirrors, in light-seconds. One round trip of the resting
   * clock therefore takes exactly 2 s, which makes "one tick = two seconds" an
   * easy number for a student to hold onto while watching γ stretch it.
   */
  ARM_LENGTH: 1,

  /**
   * How far apart the mirrors can be dragged, in light-seconds. Adjustable
   * because the *ratio* of the two tick counts is γ whatever L is: changing the
   * separation moves both clocks together and leaves the dilation factor alone,
   * which is a claim worth being able to test rather than take on faith. The
   * range is kept modest so the taller clock still fits between the readouts and
   * the rail.
   */
  MIN_ARM_LENGTH: 0.5,
  MAX_ARM_LENGTH: 1.6,
  ARM_LENGTH_DELTA: 0.1,

  /** Pixels per light-second in the clock apparatus view. */
  VIEW_SCALE: 92,

  PHOTON_RADIUS: 6,
  MIRROR_WIDTH: 74,
  MIRROR_HEIGHT: 8,

  /** Half-length of the moving clock's track, in light-seconds. */
  TRACK_HALF_LENGTH: 2.1,
} as const;

// ── Length Contraction screen ─────────────────────────────────────────────────

export const LADDER_BARN = {
  /**
   * Proper length of the barn, in light-seconds. Fixed rather than adjustable:
   * only the *ratio* of the two lengths matters, so a second length slider would
   * offer a second way to reach states the ladder slider already reaches, and the
   * barn is the better one to hold still because it is the frame the diagram is
   * drawn in.
   */
  BARN_LENGTH: 4,

  /**
   * Proper length of the ladder, in light-seconds. The default pairs with
   * {@link LADDER_BARN.DEFAULT_BETA} to put the paradox on screen in round
   * numbers: at β = 0.8, γ = 5/3, so the 5 ls ladder is measured at exactly 3 ls
   * in the barn frame and the 4 ls barn at exactly 2.4 ls in the ladder frame.
   */
  LADDER_LENGTH: 5,
  MIN_LADDER_LENGTH: 2,
  MAX_LADDER_LENGTH: 8,
  LADDER_LENGTH_DELTA: 0.5,

  /**
   * Speed of the ladder through the barn. Kept strictly positive — at β = 0 the
   * ladder never reaches the barn and the pass window is infinite — and capped a
   * little below the sim-wide 0.99, because in the ladder's frame the two door
   * slams are γβB apart: at 0.99 that window is four times longer than the fly-past
   * it brackets, and the animation becomes mostly waiting.
   */
  DEFAULT_BETA: 0.8,
  MIN_BETA: 0.1,
  MAX_BETA: 0.95,

  /**
   * How long a door is *drawn* shut either side of its slam, in seconds of the
   * frame being watched. A slam is an instant and has no duration; this is a
   * display convention, and the only one on the screen. Without it the moment the
   * whole experiment turns on would occupy a single frame of animation and nobody
   * would ever see it.
   */
  DOOR_FLASH_HALF_WIDTH: 0.35,

  /** Pixels per light-second in the stage above the diagram. */
  STAGE_VIEW_SCALE: 46,

  /** Half-width of the stage's window on space, in light-seconds. */
  STAGE_HALF_EXTENT: 7,

  /** Barn wall/door thickness and height in the stage, in pixels. */
  DOOR_WIDTH: 7,
  BARN_HEIGHT: 74,

  /** Ladder bar thickness in the stage, in pixels, and how many rungs it carries. */
  LADDER_HEIGHT: 16,
  LADDER_RUNGS: 7,
} as const;

// ── Twin Paradox screen ───────────────────────────────────────────────────────

export const TWIN = {
  /** Default turnaround event ( x, ct ), in light-seconds. */
  DEFAULT_TURNAROUND_X: 3,
  DEFAULT_TURNAROUND_CT: 4,

  /** How far, and between which times, the turn may be dragged (light-seconds). */
  MAX_TURNAROUND_X: 4.2,
  MIN_TURNAROUND_CT: 0.6,
  MAX_TURNAROUND_CT: 4.4,

  /**
   * Smallest allowed ratio of ct to |x| at the turnaround. Holding it strictly
   * above 1 keeps the outbound leg timelike; 1.04 corresponds to β ≈ 0.96, just
   * inside the sim's β cap, so the geometric constraint and the cap agree.
   */
  MIN_TIME_TO_SPACE_RATIO: 1.04,

  /**
   * Proper seconds between the light pulses each twin sends the other. One
   * second gives a handful of pulses per leg on the default trip — enough to see
   * the outbound spacing stretch and the inbound spacing crowd, few enough that
   * the diagram does not turn into hatching.
   */
  SIGNAL_INTERVAL: 1,
} as const;

/**
 * The latest reunion any allowed turn can produce, in seconds — the range of the
 * Twin Paradox screen's journey scrubber. The journey clock *is* Earth's clock on
 * that screen, so the slider is calibrated in the same seconds the Earth readout
 * shows rather than in some separate animation time.
 */
export const MAX_REUNION_TIME = 2 * TWIN.MAX_TURNAROUND_CT;

// ── Relativistic Doppler screen ───────────────────────────────────────────────

export const DOPPLER = {
  /** Emitted (rest-frame) wavelength range in nanometres — the visible band. */
  MIN_WAVELENGTH_NM: 380,
  MAX_WAVELENGTH_NM: 700,
  DEFAULT_WAVELENGTH_NM: 550,

  /**
   * Wavefronts emitted per second of the *source's own* time. The lab sees them leave
   * γ times less often, so the rate is high enough to keep a few on screen at β = 0.99.
   */
  EMISSION_RATE: 2.4,

  /** Fronts older than this many seconds are retired. */
  MAX_FRONT_AGE: 9,

  /** Pixels per light-second in the Doppler play area. */
  VIEW_SCALE: 34,

  /** Half-length of the source's track, in light-seconds. */
  TRACK_HALF_LENGTH: 7,

  /**
   * How far past the observer the source must have been when it emitted the light now
   * arriving before the fly-by may restart, in light-seconds. It guarantees that every
   * observer position sees the transverse moment and some of the recession.
   */
  RESTART_MARGIN: 2,

  /**
   * Half-width of the band of cos θ that counts as "transverse". Narrower at low
   * speed: see `dopplerPhase`.
   */
  TRANSVERSE_BAND: 0.08,

  /**
   * Where the observer starts, in light-seconds: on the source's midpoint but
   * off its line of travel. The offset is non-zero on purpose — with the observer
   * directly on the track the angle would only ever be 0 or π and the transverse
   * case, the one worth seeing because it is redshifted with nothing receding,
   * could never occur.
   */
  OBSERVER_X: 0,
  OBSERVER_DISTANCE: 2.6,

  /**
   * How far the observer may be dragged. The near limit keeps them clear of the
   * track for the reason above — and because a ray grazing the source's own path
   * makes the retarded-position construction degenerate just as it becomes most
   * interesting to look at.
   */
  OBSERVER_MAX_X: 6,
  OBSERVER_MIN_DISTANCE: 1.5,
  OBSERVER_MAX_DISTANCE: 6.5,

  /** Samples around the beaming lobe. */
  LOBE_SAMPLES: 121,

  /** Radius, in pixels, of the beaming lobe where relative intensity is 1. */
  LOBE_RADIUS: 44,

  SOURCE_RADIUS: 9,
  OBSERVER_RADIUS: 9,
} as const;

/** Selectable playback speeds in display order → simulation seconds per wall-clock second. */
export const TIME_SPEED_MULTIPLIERS: ReadonlyMap<TimeSpeed, number> = new Map([
  [TimeSpeed.FAST, 2],
  [TimeSpeed.NORMAL, 1],
  [TimeSpeed.SLOW, 0.25],
]);

SpecialRelativityNamespace.register("SpecialRelativityConstants", {
  TIME_SPEED_MULTIPLIERS,
  SCREEN_VIEW_MARGIN,
  PANEL_CORNER_RADIUS,
  FONTS,
  DIAGRAM,
  LIGHTLIKE_TOLERANCE,
  LIGHTLIKE_INTERVAL_TOLERANCE,
  EVENT,
  LIGHT_CLOCK,
  LADDER_BARN,
  TWIN,
  MAX_REUNION_TIME,
  DOPPLER,
});
