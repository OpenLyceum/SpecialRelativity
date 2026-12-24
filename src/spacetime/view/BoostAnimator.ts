/**
 * BoostAnimator.ts
 *
 * Slides β to the value a "boost to …" button asked for, and gives way as soon as the
 * user does anything that makes that target stale: changing β themselves, by whatever
 * control, or moving either event.
 */

import { Animation, Easing } from "scenerystack/twixt";
import type { SpacetimeDiagramModel } from "../model/SpacetimeDiagramModel.js";

/** Seconds a boost takes. */
const BOOST_ANIMATION_DURATION = 1.1;

export class BoostAnimator {
  private readonly model: SpacetimeDiagramModel;
  private animation: Animation | null = null;

  /** True while the animation itself is writing β, so its own changes do not stop it. */
  private isWriting = false;

  private readonly betaListener = (): void => {
    if (!this.isWriting) {
      this.stop();
    }
  };
  private readonly eventListener = (): void => this.stop();

  public constructor(model: SpacetimeDiagramModel) {
    this.model = model;
    model.relativity.betaProperty.lazyLink(this.betaListener);
    model.eventA.positionProperty.lazyLink(this.eventListener);
    model.eventB.positionProperty.lazyLink(this.eventListener);
  }

  /** Slide β to `target`, replacing any boost already under way. */
  public animateTo(target: number): void {
    this.stop();
    const betaProperty = this.model.relativity.betaProperty;
    this.animation = new Animation({
      from: betaProperty.value,
      to: target,
      setValue: (beta: number) => {
        this.isWriting = true;
        betaProperty.value = beta;
        this.isWriting = false;
      },
      duration: BOOST_ANIMATION_DURATION,
      easing: Easing.CUBIC_IN_OUT,
    });
    this.animation.start();
  }

  /** Leave β where it is. */
  public stop(): void {
    this.animation?.stop();
    this.animation = null;
  }

  public dispose(): void {
    this.stop();
    this.model.relativity.betaProperty.unlink(this.betaListener);
    this.model.eventA.positionProperty.unlink(this.eventListener);
    this.model.eventB.positionProperty.unlink(this.eventListener);
  }
}
