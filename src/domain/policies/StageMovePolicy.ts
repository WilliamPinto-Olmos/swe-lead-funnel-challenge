import { Lead } from '../entities/Lead';

export interface StageMovePolicy {
  /**
   * Validates whether a lead may move to the requested stage.
   *
   * @throws {InvalidStageTransitionError} When the policy rejects the transition.
   */
  validate(lead: Lead, targetStageId: string): void;
}
