import { Vector2 } from "scenerystack/dot";
import { describe, expect, it } from "vitest";
import { DopplerPhase } from "../src/relativistic-doppler/model/dopplerGeometry.js";
import { RelativisticDopplerModel } from "../src/relativistic-doppler/model/RelativisticDopplerModel.js";

/** Runs one fly-by from t = 0, calling `visit` at every step, until it restarts. */
const flyOnce = (model: RelativisticDopplerModel, dt: number, visit: () => void): void => {
  model.timer.timeProperty.value = 0;
  let previous = -1;
  while (model.timer.timeProperty.value > previous) {
    visit();
    previous = model.timer.timeProperty.value;
    model.step(dt);
  }
};

const phasesSeen = (model: RelativisticDopplerModel): DopplerPhase[] => {
  const seen: DopplerPhase[] = [];
  flyOnce(model, 0.01, () => {
    const phase = model.phaseProperty.value;
    if (seen.at(-1) !== phase) {
      seen.push(phase);
    }
  });
  return seen;
};

describe("the fly-by", () => {
  it("lets every observer see the source recede before it restarts", () => {
    const model = new RelativisticDopplerModel();
    for (const beta of [0.1, 0.6, 0.9, 0.99, -0.1, -0.6, -0.99]) {
      model.relativity.betaProperty.value = beta;
      for (const x of [-6, 0, 4, 6]) {
        for (const y of [-1.5, -2.6, -6.5]) {
          model.observerPositionProperty.value = new Vector2(x, y);
          let lastCosTheta = 1;
          flyOnce(model, 0.05, () => {
            lastCosTheta = model.receivedSignalProperty.value.cosTheta;
          });
          expect(lastCosTheta).toBeLessThan(-0.2);
        }
      }
    }
    model.dispose();
  });

  it("goes through the same phases whichever way the source flies", () => {
    const model = new RelativisticDopplerModel();
    for (const beta of [0.6, -0.6, 0.9, -0.9]) {
      model.relativity.betaProperty.value = beta;
      expect(phasesSeen(model)).toEqual([
        DopplerPhase.APPROACHING_BLUESHIFTED,
        DopplerPhase.APPROACHING_REDSHIFTED,
        DopplerPhase.TRANSVERSE,
        DopplerPhase.RECEDING,
      ]);
    }
    model.dispose();
  });

  it("reports a source at rest as neither approaching nor receding, and never restarts", () => {
    const model = new RelativisticDopplerModel();
    model.relativity.betaProperty.value = 0;
    for (let index = 0; index < 100; index++) {
      model.step(1);
      expect(model.phaseProperty.value).toBe(DopplerPhase.AT_REST);
    }
    expect(model.timer.timeProperty.value).toBeCloseTo(100, 8);
    model.dispose();
  });

  it("restarts when β changes", () => {
    const model = new RelativisticDopplerModel();
    model.step(3);
    model.relativity.betaProperty.value = 0.8;
    expect(model.timer.timeProperty.value).toBe(0);
    model.dispose();
  });

  it("does not restart while paused when the observer moves", () => {
    const model = new RelativisticDopplerModel();
    model.relativity.betaProperty.value = 0.9;
    model.observerPositionProperty.value = new Vector2(6, -6.5);
    model.timer.timeProperty.value = 20;
    model.timer.isPlayingProperty.value = false;
    model.observerPositionProperty.value = new Vector2(-6, -1.5);
    model.step(0.1);
    expect(model.timer.timeProperty.value).toBe(20);
    model.dispose();
  });
});
