export class StageCapacityExceededError extends Error {
  /**
   * Creates an error when a stage cannot accept another lead.
   */
  constructor(stageId: string) {
    super(`Stage ${stageId} is at full capacity`);
    this.name = 'StageCapacityExceededError';
  }
}
