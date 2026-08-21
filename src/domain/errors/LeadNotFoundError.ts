export class LeadNotFoundError extends Error {
  /**
   * Creates an error when a phone is absent from the selected funnel.
   */
  constructor(phone: string) {
    super(`Lead with phone ${phone} does not exist in the funnel`);
    this.name = 'LeadNotFoundError';
  }
}
