import { InvalidPhoneNumberError } from '../errors/InvalidPhoneNumberError';

/**
 * Trims a phone, removes one initial plus sign, and validates 10–14 digits.
 *
 * @throws {InvalidPhoneNumberError} When the normalized value is not 10–14 digits.
 */
export function normalizePhone(phone: string): string {
  const normalizedPhone = phone.trim().replace(/^\+/, '');
  if (!/^\d{10,14}$/.test(normalizedPhone)) {
    throw new InvalidPhoneNumberError(phone);
  }
  return normalizedPhone;
}
