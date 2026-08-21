export class StageNotFoundError extends Error {
  /**
   * Creates an error for a stage that is not part of the selected funnel.
   */
  constructor(stageId: string) {
    super(`Stage ${stageId} does not exist in the funnel`);
    this.name = 'StageNotFoundError';
  }
}
