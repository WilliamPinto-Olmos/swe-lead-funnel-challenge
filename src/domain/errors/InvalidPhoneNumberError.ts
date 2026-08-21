export class InvalidPhoneNumberError extends Error {
  /**
   * Creates an error for a phone number outside the supported canonical format.
   */
  constructor(phone: string) {
    super(`Phone ${phone} must contain between 10 and 14 digits`);
    this.name = 'InvalidPhoneNumberError';
  }
}
