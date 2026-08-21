export class InvalidFunnelIdError extends Error {
  /**
   * Creates an error for a funnel without a usable identifier.
   */
  constructor() {
    super('Funnel id must not be empty');
    this.name = 'InvalidFunnelIdError';
  }
}
