/**
 * createDopplerPhaseTextProperty.ts
 *
 * The sentence for the current {@link DopplerPhase}, shared by the status line and the
 * screen summary so the two cannot describe the same light differently.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringManager } from "../../i18n/StringManager.js";
import { DopplerPhase } from "../model/dopplerGeometry.js";
import type { RelativisticDopplerModel } from "../model/RelativisticDopplerModel.js";

/** The caller owns the returned Property and must dispose it. */
export const createDopplerPhaseTextProperty = (model: RelativisticDopplerModel): TReadOnlyProperty<string> => {
  const strings = StringManager.getInstance().getRelativisticDopplerStrings();
  return new DerivedProperty(
    [
      model.phaseProperty,
      strings.atRestStringProperty,
      strings.approachingStringProperty,
      strings.approachingRedshiftedStringProperty,
      strings.transverseStringProperty,
      strings.recedingStringProperty,
    ],
    (phase, atRest, approaching, approachingRedshifted, transverse, receding) => {
      const phrases: Record<DopplerPhase, string> = {
        [DopplerPhase.AT_REST]: atRest,
        [DopplerPhase.APPROACHING_BLUESHIFTED]: approaching,
        [DopplerPhase.APPROACHING_REDSHIFTED]: approachingRedshifted,
        [DopplerPhase.TRANSVERSE]: transverse,
        [DopplerPhase.RECEDING]: receding,
      };
      return phrases[phase];
    },
  );
};
