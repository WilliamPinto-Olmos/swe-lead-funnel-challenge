export class ConcurrentLeadUpdateError extends Error {
  /**
   * Creates an error when persisted state no longer matches a validated snapshot.
   */
  constructor(phone: string) {
    super(`Lead ${phone} changed while the move was being processed`);
    this.name = 'ConcurrentLeadUpdateError';
  }
}
