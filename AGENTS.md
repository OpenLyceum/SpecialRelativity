# AGENTS.md — Special Relativity

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md).

## Project

A five-screen simulation of flat-spacetime special relativity: **Light Clock**, **Spacetime
Diagram**, **Length Contraction**, **Twin Paradox**, **Relativistic Doppler**. Original work, not a
PhET or NAAP port. Forked from `SceneryStackTemplate` on 31 Jul 2026.

Read [`doc/model.md`](doc/model.md) before changing anything physical, and
[`doc/implementation-notes.md`](doc/implementation-notes.md) before changing anything structural.

### The three conventions that govern everything

1. **Natural units, c = 1.** Distance in light-seconds, time in seconds, so `ct` is also in
   light-seconds and light rays are always at 45°. No code multiplies or divides by c; if you find
   yourself wanting to, something upstream is wrong.
2. **An event is `Vector2( x, ct )`** — space in `.x`, time in `.y`. This matches the diagram
   (x across, ct up) so points can go straight to a bamboo `ChartTransform`.
3. **s² = x² − (ct)²**, signature (+,−): spacelike separations are positive.

## Key files

| File | Purpose |
|---|---|
| `src/common/model/lorentz.ts` | **The heart of the sim.** Pure kinematics: γ, rapidity, boost matrix, interval, causal classification, hyperbolas, simultaneity lines, axis projections, the rest and simultaneity frames of a pair, proper time, velocity addition, Doppler, aberration, beaming |
| `src/common/model/SpecialRelativityModel.ts` | Property layer over `lorentz.ts` (β, γ, η, boost matrix). Each screen model owns its own instance — nothing is shared live between screens |
| `src/common/model/SpacetimeEvent.ts` | One draggable event: position + drag bounds |
| `src/common/view/MinkowskiDiagramNode.ts` | The spacetime diagram: bamboo frame, light cone, sheared primed axes and grid |
| `src/common/view/DraggableMarkerNode.ts` | Draggable labelled dot (mouse + keyboard through one transform) |
| `src/common/view/SpacetimeEventNode.ts` | The above, bound to a `SpacetimeEvent` so position and bounds cannot be mismatched |
| `src/common/view/controlHelpers.ts` | `createNumberControl` / `createCheckbox` / `createReadoutRow` — the controls every screen shares |
| `src/common/TimeModel.ts` | Composable clock: play/pause, speed, `scaledDt`, step forward/back |
| `src/SpecialRelativityColors.ts` | `ProfileColorProperty` table **and the sim's colour language** — read its header before adding a colour |
| `src/SpecialRelativityConstants.ts` | Grouped `as const` blocks (`DIAGRAM`, `EVENT`, `LIGHT_CLOCK`, `LADDER_BARN`, `TWIN`, `DOPPLER`, `FONTS`) |
| `src/light-clock/model/lightClockGeometry.ts` | Photon height, tick counts, the zigzag trail, the light-travel triangle |
| `src/length-contraction/model/ladderBarnGeometry.ts` | Contracted lengths, both frames' snapshots, the two door-slam events, the fitting verdicts, world sheets, and the simultaneity slices in lab coordinates |
| `src/twin-paradox/model/twinJourney.ts` | Both worldlines, proper times, the simultaneity jump, the pulses the twins exchange |
| `src/relativistic-doppler/model/dopplerGeometry.ts` | Retarded emission solve (for an arbitrary observer position), received signal, wavefronts, beaming lobe |

## Model

Physics and behavior: `doc/model.md`.

## Accessibility

Standard fleet pattern. Per-screen a11y strings live under `a11y.<screenKey>` in each locale JSON and
are reached via `StringManager.get<Screen>A11yStrings()`. Every screen has a `*ScreenSummaryContent`
with a **live** `currentDetailsContent`, a wrapper `Node` carrying `pdomOrder` (Reset All last), and a
`*KeyboardHelpContent`.

Live summary text is deliberately coarse — tick counts rather than clock readings, values rounded to
one or two decimals — because a paragraph that changes every frame cannot be read by a screen reader.
Full convention: [Baton/ACCESSIBILITY.md](https://github.com/OpenLyceum/Baton/blob/main/ACCESSIBILITY.md).

## Compliance carve-outs

None.

## Testing

`npm test` — Vitest, `happy-dom`, `--expose-gc`.

| Path | Purpose |
|---|---|
| `tests/lorentz.test.ts` | Kinematics: γ, boosts, invariance, causal structure, velocity addition, Doppler, aberration, beaming |
| `tests/lightClockGeometry.test.ts` | Photon path, tick counts, and the independent "the photon travels at c" check |
| `tests/ladderBarnGeometry.test.ts` | Contraction by γ, both frames' fitting verdicts re-derived by sweeping the drawn snapshots, the slams' spacelike separation and invariant interval, and the check that no door is ever drawn shut through the ladder |
| `tests/twinJourney.test.ts` | Proper times and the Earth-time accounting identity at the turn |
| `tests/dopplerGeometry.test.ts` | The retarded solve, the three Doppler limits, the phase of the fly-by, wavefronts arriving at D times the rest rate, the beaming lobe |
| `tests/SpacetimeDiagramModel.test.ts` | The lightlike band in light-seconds, and that the verdict, the order readout and the make-simultaneous button never disagree |
| `tests/BoostAnimator.test.ts` | A boost gives way when β or an event is changed under it |
| `tests/primedAxisLabels.test.ts` | The labelled end of each primed axis is on the frame, for every diagram window |
| `tests/LengthContractionModel.test.ts` | The slam buttons, the doors held open, the wrapping scene clock |
| `tests/RelativisticDopplerModel.test.ts` | Every observer sees recession before the restart; phases in both directions |
| `tests/screenModelReset.test.ts` | Every settable Property of every screen model is restored by `reset()` |
| `tests/LightClockModel.test.ts` | Changing β or the arm length restarts the run; tick counts never fall |
| `tests/TwinParadoxModel.test.ts` | Playback clamping when the turn is dragged under a running clock |
| `tests/TimeModel.test.ts` | The shared clock |
| `tests/memory-leak.test.ts` | WeakRef + `forceGC` dispose regression for every disposable model |

House style is three layers per module: hand-computed values; **independent structural checks** that
the implementation cannot pass by restating its own formula; and a sweep over the parameter extremes.
Layer 2 is where the value is — add to it when adding physics.

## Development notes

Query parameters: `?initialBeta=0.8`, `?showRapidity=true`, `?shadeLightCone=true`.

### Quirks worth knowing before you edit

- **Everything animated is a closed form of one accumulating clock.** Nothing else carries state
  between frames. This is why step-backward works with no history buffer and why the animation cannot
  drift. Keep it that way. (The clock is `timer.timeProperty` on three screens; the Twin Paradox
  screen's is `journeyTimeProperty`, in Earth seconds — see below.)
- **The primed-frame shear happens in model space, never on the `ChartTransform`.** bamboo has no
  skew; every primed line is computed in unprimed `(x, ct)` and handed to the ordinary transform.
- **`MinkowskiDiagramNode` derives its view height** from its width and the coordinate ranges, so
  equal pixels-per-light-second is structural rather than asserted. `DIAGRAM` has no `VIEW_HEIGHT`
  on purpose — do not add one.
- **`plotLayer` is clipped, `overlayLayer` is not.** Curves go in the first, event markers in the
  second, so an event dragged onto the frame edge is not sliced in half.
- **Tolerance bands are a model-layer concern.** `separationOf()` defaults to exact; only the model
  passes `LIGHTLIKE_TOLERANCE`. Do not push tolerance into `lorentz.ts` — the tests rely on exactness.
- **`LIGHTLIKE_TOLERANCE` is in light-seconds (||Δx| − |Δct||), not s².** A band in s² made any two
  nearby events "lightlike" whatever their direction. `SpacetimeDiagramModel` derives the order
  verdict, the order readout and the make-simultaneous button from that one classification, so they
  cannot contradict each other; keep it that way.
- **Changing β or the arm length restarts the Light Clock.** The moving clock reads t/γ, which is its
  proper time only if β never changed; without the restart its tick count would fall when β rises.
- **The Doppler source has been flying forever; t = 0 is when it reaches the track.** `wavefrontsAt`
  therefore includes fronts emitted before t = 0, matching the retarded solve, and the ray layer is
  clipped to the stage because the emission point is off-stage early in the fly-by.
- **`simultaneityJump` uses signed `x`, not `|x|`.** Since β = x/ct, the product β·x is x²/ct and the
  jump is forward whichever way the traveller went. Using `|x|` reports a backwards jump for a
  leftward trip; this was a real bug the tests caught.
- **`TwinParadoxModel.earthClockProperty` is an alias** for `currentLabTimeProperty`, so only one of
  them is disposed. Do not "fix" it.
- **The Twin Paradox screen has no `SpecialRelativityModel`** — its β is derived from the turn's
  position, not chosen. Adding a velocity slider there would create two sources of truth.
- **The Twin Paradox screen ignores `timer.timeProperty`.** Its clock is `journeyTimeProperty`, in
  seconds of *Earth* time, so the scrubber, the ct axis and the Earth readout are one number; the
  `TimeModel` is kept only for play/pause and speed. The scrubber's reachable end follows the turn
  through `NumberControl`'s `enabledRangeProperty` — clamping the Property inside its own listener is
  reentrant and axon rejects it.
- **`DraggableMarkerNode` removes its drag listeners before disposing them**, or `hotkeyManager` keeps
  the disposed node reachable and `tests/memory-leak.test.ts` fails. This is why every draggable in
  the sim goes through that one node.
- **Never ask `clockPosition()` for the position at a rail wrap.** `traverseStartTime()` returns
  exactly that instant, and `β·t_wrap` rounds onto either side of the modulo — the answer can flip to
  the far end of the rail. Use `traverseStartPosition()`, which returns the rail end exactly. This was
  a real bug in `photonTrail`, caught by the light-clock triangle's structural test.
- **The Length Contraction screen's clock is one number read by two frames.** `sceneTimeProperty` is
  barn time `ct` or ladder time `ct′` depending on the toggle. This is legitimate only because both
  frames' clocks are zeroed on the same event — the ladder's centre passing the barn's centre — which
  is the one instant they can agree to label. Do not add a second clock.
- **The Length Contraction diagram is always in barn-frame coordinates**, and the frame toggle changes
  exactly one thing on it: the tilt of the simultaneity slice. Its `betaProperty` is therefore a
  derived 0-or-β, not the model's β. Switching the diagram's coordinates with the toggle would destroy
  the screen's point, which is that both frames are describing the same picture.
- **That screen has no scrubber, on purpose.** At high β in the ladder frame the window is set by the
  slams (γβB apart), not by the fly-past, so a fixed-range slider would have had a few percent of
  useful travel. The two "go to slam" buttons replace it and teach better: in the barn frame they land
  on the same instant.
- **Its β is capped at 0.95, not the sim-wide 0.99**, and floored at 0.1. Documented in
  `LADDER_BARN`; both bounds are about the animation window, not the arithmetic.
- **The Doppler screen uses the retarded emission event**, not the source's current position. That is
  what makes the transverse redshift come out at exactly γ — from wherever the observer is standing.
- **`ReceivedSignal.cosTheta` is measured from the source's velocity**, not from +x, so pair it with |β|.
  `dopplerPhase()` turns it and D into the one classification the status line and the summary share.
- **`DOPPLER.EMISSION_RATE` is per second of the source's own time.** `wavefrontsAt` divides it by γ;
  without that the picture shows the classical Doppler effect and no transverse shift.
- **The Doppler fly-by outlasts the track** for some observers (`flyByDuration`), so the source can run
  past its end. The source layer is clipped to the stage for that reason.
- **A door is drawn shut only while its doorway is clear** (`doorStatesAt`), and never when L₀/γ > B.
- **β changes from anything but `BoostAnimator` stop a running boost.** Do not animate β any other way.
- **Beaming is D⁴** (bolometric flux). D³ and D² are also correct, for other measured quantities; the
  choice is documented in `lorentz.ts` and `doc/model.md`. Change it only together with the docs.

### PWA

After `npm run build`, the sim is installable offline via Workbox (`dist/manifest.webmanifest`).

### Ideas for a sixth screen

The four topics still untouched, roughly in order of how much they would reuse:

- **Velocity addition.** `velocityAddition()` already exists in `lorentz.ts` and is unit-tested but is
  not on screen anywhere. A rocket firing a probe forward, with the two boosts composing on a rapidity
  scale that *does* add, would need little more than the existing diagram.
- **Relativity of simultaneity as a train-and-lightning screen.** Cheaper than it sounds — it is the
  Length Contraction screen's machinery with the two events on a moving object rather than a fixed one.
- **Momentum and energy.** The one genuinely new module: E = γm, p = γmβ, and E² − p² = m² as a fourth
  invariant hyperbola to sit beside the one the Spacetime Diagram screen already draws.
- **Reciprocity of time dilation.** The classic misconception the sim does not yet address head-on: a
  frame toggle on the Light Clock screen, so that each clock in turn is the one at rest and the *other*
  is the one running slow. The Length Contraction screen's frame selector is the pattern to copy.
