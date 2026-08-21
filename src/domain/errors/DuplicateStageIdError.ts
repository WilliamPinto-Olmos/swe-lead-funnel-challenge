export class DuplicateStageIdError extends Error {
  /**
   * Creates an error for a repeated stage identifier in one funnel.
   */
  constructor(stageId: string) {
    super(`Stage id ${stageId} is duplicated`);
    this.name = 'DuplicateStageIdError';
  }
}
