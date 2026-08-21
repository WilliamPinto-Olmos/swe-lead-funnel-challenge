import { Funnel } from '../../domain/entities/Funnel';
import { Lead } from '../../domain/entities/Lead';
import { DuplicateLeadError } from '../../domain/errors/DuplicateLeadError';
import { StageCapacityExceededError } from '../../domain/errors/StageCapacityExceededError';
import { LeadRepository } from '../../domain/repositories/LeadRepository';
import { hasAvailableCapacity } from '../../domain/validation/hasAvailableCapacity';

export interface AddLeadToFunnelData {
  phone: string;
  name: string;
}

export class AddLeadToFunnel {
  /**
   * Creates the use case for a repository port and a target funnel.
   */
  constructor(
    private readonly repository: LeadRepository,
    private readonly funnel: Funnel
  ) {}

  /**
   * Validates capacity and uniqueness, then atomically adds a lead to the first stage.
   *
   * @throws {InvalidPhoneNumberError} When the phone cannot be normalized.
   * @throws {InvalidLeadNameError} When the lead name is empty.
   * @throws {StageCapacityExceededError} When the first stage is full.
   * @throws {DuplicateLeadError} When the phone already exists in the funnel.
   */
  async execute(data: AddLeadToFunnelData): Promise<void> {
    const firstStage = this.funnel.getFirstStage();
    const lead = new Lead(data.phone, data.name, firstStage.id);
    const leadsInFirstStage = await this.repository.findByStage(
      this.funnel.id,
      firstStage.id
    );

    if (
      !hasAvailableCapacity(firstStage.capacity, leadsInFirstStage.length)
    ) {
      throw new StageCapacityExceededError(firstStage.id);
    }

    const duplicate = await this.repository.findByPhone(
      this.funnel.id,
      lead.phone
    );
    if (duplicate !== null) {
      throw new DuplicateLeadError(lead.phone);
    }

    await this.repository.add({
      funnelId: this.funnel.id,
      lead,
      stageCapacity: firstStage.capacity,
    });
  }
}
