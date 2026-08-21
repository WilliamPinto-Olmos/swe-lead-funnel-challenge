export class InvalidStageTransitionError extends Error {
  /**
   * Creates an error with the reason a stage transition was rejected.
   */
  constructor(message: string) {
    super(message);
    this.name = 'InvalidStageTransitionError';
  }
}
