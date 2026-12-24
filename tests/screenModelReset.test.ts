/**
 * screenModelReset.test.ts
 *
 * Reset All must restore every setting. For each screen model this moves every
 * settable Property off its starting value, resets, and compares them all. The
 * Properties are found by walking the model, so one added later without a change to
 * `disturb` — or without a line in reset() — fails here.
 */

import { DerivedProperty, ReadOnlyProperty } from "scenerystack/axon";
import { Vector2 } from "scenerystack/dot";
import { TimeSpeed } from "scenerystack/scenery-phet";
import { describe, expect, it } from "vitest";
import { SpacetimeEvent } from "../src/common/model/SpacetimeEvent.js";
import { SpecialRelativityModel } from "../src/common/model/SpecialRelativityModel.js";
import { TimeModel } from "../src/common/TimeModel.js";
import { LengthContractionModel } from "../src/length-contraction/model/LengthContractionModel.js";
import { ObservationFrame } from "../src/length-contraction/model/ladderBarnGeometry.js";
import { LightClockModel } from "../src/light-clock/model/LightClockModel.js";
import { RelativisticDopplerModel } from "../src/relativistic-doppler/model/RelativisticDopplerModel.js";
import { SpacetimeDiagramModel } from "../src/spacetime/model/SpacetimeDiagramModel.js";
import { TwinParadoxModel } from "../src/twin-paradox/model/TwinParadoxModel.js";

/** Fixed for the life of the model, or not used by the screen, so never disturbed. */
const FIXED = /BoundsProperty$/;

/** Every settable Property of `owner` and of the sub-models it is composed from, by path. */
const settableProperties = (owner: object, prefix = ""): Map<string, ReadOnlyProperty<unknown>> => {
  const found = new Map<string, ReadOnlyProperty<unknown>>();
  for (const [key, value] of Object.entries(owner)) {
    if (value instanceof ReadOnlyProperty) {
      if (!(value instanceof DerivedProperty || FIXED.test(key))) {
        found.set(prefix + key, value);
      }
    } else if (
      value instanceof SpecialRelativityModel ||
      value instanceof SpacetimeEvent ||
      value instanceof TimeModel
    ) {
      for (const [path, property] of settableProperties(value, `${prefix}${key}.`)) {
        found.set(path, property);
      }
    }
  }
  return found;
};

const disturbTimer = (timer: TimeModel): void => {
  timer.isPlayingProperty.toggle();
  timer.timeSpeedProperty.value = TimeSpeed.SLOW;
  timer.timeProperty.value = 1.5;
};

const expectResetRestoresEverything = <T extends { reset: () => void; dispose: () => void }>(
  model: T,
  disturb: (model: T) => void,
): void => {
  const properties = settableProperties(model);
  const initial = new Map([...properties].map(([path, property]) => [path, property.value]));
  expect(properties.size).toBeGreaterThan(3);

  disturb(model);
  for (const [path, property] of properties) {
    expect(property.value, `${path} should have been disturbed`).not.toEqual(initial.get(path));
  }

  model.reset();
  for (const [path, property] of properties) {
    expect(property.value, `${path} should have been reset`).toEqual(initial.get(path));
  }
  model.dispose();
};

describe("reset() restores every setting", () => {
  it("on the Light Clock screen", () => {
    expectResetRestoresEverything(new LightClockModel(), (model) => {
      model.relativity.betaProperty.value = -0.3;
      model.armLengthProperty.value = 1.4;
      model.showPhotonTrailProperty.toggle();
      model.showTriangleProperty.toggle();
      disturbTimer(model.timer);
    });
  });

  it("on the Spacetime Diagram screen", () => {
    expectResetRestoresEverything(new SpacetimeDiagramModel(), (model) => {
      model.relativity.betaProperty.value = -0.3;
      model.eventA.positionProperty.value = new Vector2(1, -1);
      model.eventB.positionProperty.value = new Vector2(-1, 4);
      model.selectedEventProperty.value = model.eventA;
      model.showLightConeProperty.toggle();
      model.shadeLightConeProperty.toggle();
      model.showPrimedFrameProperty.toggle();
      model.showPrimedGridProperty.toggle();
      model.showSimultaneityProperty.toggle();
      model.showHyperbolasProperty.toggle();
      model.showProjectionsProperty.toggle();
    });
  });

  it("on the Length Contraction screen", () => {
    expectResetRestoresEverything(new LengthContractionModel(), (model) => {
      model.betaProperty.value = 0.4;
      model.ladderLengthProperty.value = 7;
      model.frameProperty.value = ObservationFrame.LADDER;
      model.sceneTimeProperty.value = 1;
      model.showWorldSheetsProperty.toggle();
      model.showSliceProperty.toggle();
      disturbTimer(model.timer);
    });
  });

  it("on the Twin Paradox screen", () => {
    expectResetRestoresEverything(new TwinParadoxModel(), (model) => {
      model.turnaround.positionProperty.value = new Vector2(-1, 3);
      model.journeyTimeProperty.value = 2;
      model.showSimultaneityProperty.toggle();
      model.showSignalsProperty.toggle();
      disturbTimer(model.timer);
    });
  });

  it("on the Relativistic Doppler screen", () => {
    expectResetRestoresEverything(new RelativisticDopplerModel(), (model) => {
      model.relativity.betaProperty.value = -0.3;
      model.emittedWavelengthProperty.value = 450;
      model.observerPositionProperty.value = new Vector2(3, -4);
      model.showWavefrontsProperty.toggle();
      model.showBeamingProperty.toggle();
      model.showLightRayProperty.toggle();
      disturbTimer(model.timer);
    });
  });
});
