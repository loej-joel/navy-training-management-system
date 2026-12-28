import { customAlphabet } from 'nanoid';

/**
 * Generates a unique alphanumeric Personnel ID
 * Format: 8 characters (uppercase letters and numbers)
 * Example: NP7X4K2M
 */
export class PersonnelIdGenerator {
  private static readonly alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  private static readonly idLength = 8;
  private static readonly prefix = 'NP';

  static generate(): string {
    const nanoid = customAlphabet(this.alphabet, this.idLength - this.prefix.length);
    return `${this.prefix}${nanoid()}`;
  }

  /**
   * Validates if a personnel ID follows the correct format
   */
  static isValid(personnelId: string): boolean {
    if (!personnelId || personnelId.length !== this.idLength) {
      return false;
    }

    if (!personnelId.startsWith(this.prefix)) {
      return false;
    }

    const alphanumericRegex = /^[A-Z0-9]+$/;
    return alphanumericRegex.test(personnelId);
  }
}
