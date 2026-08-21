import { Lead } from '../entities/Lead';
import { StageMovePolicy } from './StageMovePolicy';

export class StageMovePolicyEvaluator implements StageMovePolicy {
  /**
   * Creates an evaluator that applies every policy in declaration order.
   */
  constructor(private readonly policies: readonly StageMovePolicy[]) {}

  /**
   * Evaluates all configured policies and stops at the first rejection.
   *
   * @throws {InvalidStageTransitionError} When any configured policy rejects.
   */
  validate(lead: Lead, targetStageId: string): void {
    for (const policy of this.policies) {
      policy.validate(lead, targetStageId);
    }
  }
}
