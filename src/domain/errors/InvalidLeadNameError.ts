export class InvalidLeadNameError extends Error {
  /**
   * Creates an error for a lead whose name has no visible characters.
   */
  constructor() {
    super('Lead name must not be empty');
    this.name = 'InvalidLeadNameError';
  }
}
