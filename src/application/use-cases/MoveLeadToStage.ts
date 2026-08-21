import { Funnel } from '../../domain/entities/Funnel';
import { LeadNotFoundError } from '../../domain/errors/LeadNotFoundError';
import { StageCapacityExceededError } from '../../domain/errors/StageCapacityExceededError';
import { StageNotFoundError } from '../../domain/errors/StageNotFoundError';
import { StageMovePolicy } from '../../domain/policies/StageMovePolicy';
import { LeadRepository } from '../../domain/repositories/LeadRepository';
import { hasAvailableCapacity } from '../../domain/validation/hasAvailableCapacity';
import { normalizePhone } from '../../domain/validation/normalizePhone';

export interface MoveLeadToStageData {
  phone: string;
  targetStageId: string;
}

export class MoveLeadToStage {
  /**
   * Creates the use case with its repository, funnel, and composed transition policy.
   */
  constructor(
    private readonly repository: LeadRepository,
    private readonly funnel: Funnel,
    private readonly policy: StageMovePolicy
  ) {}

  /**
   * Validates the requested move and atomically persists a new lead instance.
   *
   * @throws {InvalidPhoneNumberError} When the phone cannot be normalized.
   * @throws {LeadNotFoundError} When the phone is absent from the funnel.
   * @throws {StageNotFoundError} When the target stage does not exist.
   * @throws {InvalidStageTransitionError} When an injected policy rejects the move.
   * @throws {StageCapacityExceededError} When the target stage is full.
   * @throws {ConcurrentLeadUpdateError} When persisted state changed after validation.
   */
  async execute(data: MoveLeadToStageData): Promise<void> {
    const phone = normalizePhone(data.phone);
    const lead = await this.repository.findByPhone(this.funnel.id, phone);
    if (lead === null) {
      throw new LeadNotFoundError(phone);
    }

    const targetStage = this.funnel.findStage(data.targetStageId);
    if (targetStage === undefined) {
      throw new StageNotFoundError(data.targetStageId);
    }

    const movedLead = lead.moveTo(targetStage.id, this.policy);
    const targetLeads = await this.repository.findByStage(
      this.funnel.id,
      targetStage.id
    );
    if (!hasAvailableCapacity(targetStage.capacity, targetLeads.length)) {
      throw new StageCapacityExceededError(targetStage.id);
    }

    await this.repository.move({
      funnelId: this.funnel.id,
      lead: movedLead,
      expectedSourceStageId: lead.stageId,
      expectedTargetOccupancy: targetLeads.length,
      targetCapacity: targetStage.capacity,
    });
  }
}
