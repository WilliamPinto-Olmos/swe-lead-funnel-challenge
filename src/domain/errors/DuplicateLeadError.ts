export class DuplicateLeadError extends Error {
  /**
   * Creates an error for a phone already registered in the same funnel.
   */
  constructor(phone: string) {
    super(`A lead with phone ${phone} already exists in the funnel`);
    this.name = 'DuplicateLeadError';
  }
}
