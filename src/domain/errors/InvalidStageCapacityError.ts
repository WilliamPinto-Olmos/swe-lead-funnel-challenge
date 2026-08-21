export class InvalidStageCapacityError extends Error {
  /**
   * Creates an error for a capacity that is not a positive integer.
   */
  constructor(stageId: string) {
    super(`Stage ${stageId} capacity must be a positive integer`);
    this.name = 'InvalidStageCapacityError';
  }
}
