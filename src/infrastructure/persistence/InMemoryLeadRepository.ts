import { Lead } from '../../domain/entities/Lead';
import { ConcurrentLeadUpdateError } from '../../domain/errors/ConcurrentLeadUpdateError';
import { DuplicateLeadError } from '../../domain/errors/DuplicateLeadError';
import { LeadNotFoundError } from '../../domain/errors/LeadNotFoundError';
import { StageCapacityExceededError } from '../../domain/errors/StageCapacityExceededError';
import {
  AddLeadOperation,
  LeadRepository,
  MoveLeadOperation,
} from '../../domain/repositories/LeadRepository';
import { hasAvailableCapacity } from '../../domain/validation/hasAvailableCapacity';

export class InMemoryLeadRepository implements LeadRepository {
  private readonly leadsByFunnel = new Map<string, Map<string, Lead>>();
  private readonly phonesByStageByFunnel = new Map<
    string,
    Map<string, Set<string>>
  >();

  /**
   * Atomically adds a lead to both indexes after checking capacity and uniqueness.
   *
   * @throws {StageCapacityExceededError} When the destination stage is full.
   * @throws {DuplicateLeadError} When the phone already exists in the funnel.
   */
  async add(operation: AddLeadOperation): Promise<void> {
    const leads = this.getLeads(operation.funnelId);
    const stagePhones = this.getStagePhones(
      operation.funnelId,
      operation.lead.stageId
    );

    if (!hasAvailableCapacity(operation.stageCapacity, stagePhones.size)) {
      throw new StageCapacityExceededError(operation.lead.stageId);
    }
    if (leads.has(operation.lead.phone)) {
      throw new DuplicateLeadError(operation.lead.phone);
    }

    leads.set(operation.lead.phone, operation.lead);
    stagePhones.add(operation.lead.phone);
  }

  /**
   * Atomically moves a lead when the current indexes match the validated snapshot.
   *
   * @throws {LeadNotFoundError} When the lead no longer exists.
   * @throws {ConcurrentLeadUpdateError} When the source or target state changed.
   * @throws {StageCapacityExceededError} When the destination stage is full.
   */
  async move(operation: MoveLeadOperation): Promise<void> {
    const leads = this.getLeads(operation.funnelId);
    const currentLead = leads.get(operation.lead.phone);
    if (currentLead === undefined) {
      throw new LeadNotFoundError(operation.lead.phone);
    }

    const targetPhones = this.getStagePhones(
      operation.funnelId,
      operation.lead.stageId
    );
    if (
      currentLead.stageId !== operation.expectedSourceStageId ||
      targetPhones.size !== operation.expectedTargetOccupancy
    ) {
      throw new ConcurrentLeadUpdateError(operation.lead.phone);
    }
    if (!hasAvailableCapacity(operation.targetCapacity, targetPhones.size)) {
      throw new StageCapacityExceededError(operation.lead.stageId);
    }

    this.getStagePhones(operation.funnelId, currentLead.stageId).delete(
      currentLead.phone
    );
    leads.set(operation.lead.phone, operation.lead);
    targetPhones.add(operation.lead.phone);
  }

  /**
   * Finds a lead by phone without crossing a funnel boundary.
   */
  async findByPhone(funnelId: string, phone: string): Promise<Lead | null> {
    return this.leadsByFunnel.get(funnelId)?.get(phone) ?? null;
  }

  /**
   * Resolves the stage index into immutable lead instances for one funnel.
   */
  async findByStage(funnelId: string, stageId: string): Promise<Lead[]> {
    const leads = this.leadsByFunnel.get(funnelId);
    const phones = this.phonesByStageByFunnel.get(funnelId)?.get(stageId);
    if (leads === undefined || phones === undefined) {
      return [];
    }

    return Array.from(phones)
      .map((phone) => leads.get(phone))
      .filter((lead): lead is Lead => lead !== undefined);
  }

  /**
   * Returns the phone index for a funnel, creating it on first write access.
   */
  private getLeads(funnelId: string): Map<string, Lead> {
    let leads = this.leadsByFunnel.get(funnelId);
    if (leads === undefined) {
      leads = new Map<string, Lead>();
      this.leadsByFunnel.set(funnelId, leads);
    }
    return leads;
  }

  /**
   * Returns the phone set for a funnel stage, creating missing indexes.
   */
  private getStagePhones(funnelId: string, stageId: string): Set<string> {
    let stages = this.phonesByStageByFunnel.get(funnelId);
    if (stages === undefined) {
      stages = new Map<string, Set<string>>();
      this.phonesByStageByFunnel.set(funnelId, stages);
    }

    let phones = stages.get(stageId);
    if (phones === undefined) {
      phones = new Set<string>();
      stages.set(stageId, phones);
    }
    return phones;
  }
}
