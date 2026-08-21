import { InvalidStageTransitionError } from '../errors/InvalidStageTransitionError';
import { Lead } from '../entities/Lead';
import { StageMovePolicy } from './StageMovePolicy';

export class RejectSameStageMovePolicy implements StageMovePolicy {
  /**
   * Rejects a move when the destination equals the lead's current stage.
   *
   * @throws {InvalidStageTransitionError} When the target is the current stage.
   */
  validate(lead: Lead, targetStageId: string): void {
    if (lead.stageId === targetStageId) {
      throw new InvalidStageTransitionError(
        `Lead ${lead.phone} is already in stage ${targetStageId}`
      );
    }
  }
}
