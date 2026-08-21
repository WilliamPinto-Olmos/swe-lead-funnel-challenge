export class InvalidFunnelStagesError extends Error {
  /**
   * Creates an error when a funnel cannot support stage transitions.
   */
  constructor() {
    super('A funnel must contain at least two stages');
    this.name = 'InvalidFunnelStagesError';
  }
}
