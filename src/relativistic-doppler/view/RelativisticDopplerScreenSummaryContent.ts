/**
 * RelativisticDopplerScreenSummaryContent.ts
 *
 * The accessible screen summary for the Relativistic Doppler screen.
 *
 * Everything the observer measures changes continuously as the source flies past, and
 * a paragraph rewritten every frame cannot be read. So while the clock runs the
 * paragraph gives only what holds still for a while: the settings, and whether the
 * source is approaching, transverse or receding. The measured numbers are added when
 * the clock is paused.
 */
import { DerivedProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import type { RelativisticDopplerModel } from "../model/RelativisticDopplerModel.js";
import { createDopplerPhaseTextProperty } from "./createDopplerPhaseTextProperty.js";

export class RelativisticDopplerScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: RelativisticDopplerModel) {
    const a11y = StringManager.getInstance().getRelativisticDopplerA11yStrings();

    const phaseTextProperty = createDopplerPhaseTextProperty(model);
    const currentDetailsProperty = new DerivedProperty(
      [
        a11y.currentDetailsStringProperty,
        model.relativity.betaProperty,
        model.emittedWavelengthProperty,
        phaseTextProperty,
        a11y.measuredDetailsStringProperty,
        model.timer.isPlayingProperty,
        model.receivedSignalProperty,
      ],
      (pattern, beta, emitted, status, measuredPattern, isPlaying, signal) => {
        const details = StringUtils.fillIn(pattern, {
          beta: toFixed(beta, 2),
          emitted: toFixed(emitted, 0),
          status,
        });
        if (isPlaying) {
          return details;
        }
        const measured = StringUtils.fillIn(measuredPattern, {
          observed: toFixed(signal.observedWavelength, 0),
          doppler: toFixed(signal.doppler, 2),
          brightness: toFixed(signal.relativeBrightness, 2),
        });
        return `${details} ${measured}`;
      },
    );

    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: currentDetailsProperty,
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });

    this.disposeEmitter.addListener(() => {
      currentDetailsProperty.dispose();
      phaseTextProperty.dispose();
    });
  }
}
