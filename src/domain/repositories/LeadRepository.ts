import { Lead } from '../entities/Lead';

export interface AddLeadOperation {
  readonly funnelId: string;
  readonly lead: Lead;
  readonly stageCapacity?: number;
}

export interface MoveLeadOperation {
  readonly funnelId: string;
  readonly lead: Lead;
  readonly expectedSourceStageId: string;
  readonly expectedTargetOccupancy: number;
  readonly targetCapacity?: number;
}

export interface LeadRepository {
  /**
   * Atomically adds a lead while enforcing duplicate and stage-capacity rules.
   */
  add(operation: AddLeadOperation): Promise<void>;

  /**
   * Atomically replaces a lead after verifying its previously observed state.
   */
  move(operation: MoveLeadOperation): Promise<void>;

  /**
   * Finds a lead by canonical phone number within one funnel.
   */
  findByPhone(funnelId: string, phone: string): Promise<Lead | null>;

  /**
   * Finds every lead assigned to a stage within one funnel.
   */
  findByStage(funnelId: string, stageId: string): Promise<Lead[]>;
}
