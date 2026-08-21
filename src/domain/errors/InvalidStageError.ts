export class InvalidStageError extends Error {
  /**
   * Creates an error for a stage with an empty id or name.
   */
  constructor() {
    super('Stage id and name must not be empty');
    this.name = 'InvalidStageError';
  }
}
