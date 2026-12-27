/**
 * The parts that all IBAN validators share. An IBAN is a country code, two
 * check digits (ISO 7064 Mod 97, 10) and the national account number.
 *
 * Only used for countries where the national account number is all digits.
 */

import * as exceptions from '../exceptions';
import * as strings from './strings';

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * The two check digits (02 to 98) that belong after the value.
 *
 * Compare these with the ones in the number. Testing only for a remainder of 1
 * would also accept 00, 01 and 99, which the formula can't produce.
 *
 * The value may only have digits and the letters A-Z.
 */
export function mod97CheckDigits(value: string): string {
  const rest = [...`${value}00`].reduce((acc, c) => {
    const v = ALPHABET.indexOf(c);

    return (acc * (v > 9 ? 100 : 10) + v) % 97;
  }, 0);

  return String(98 - rest).padStart(2, '0');
}

export function cleanIban(
  input: string,
): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

export function formatIban(input: string): string {
  const [value] = cleanIban(input);

  return (value.match(/.{1,4}/g) ?? []).join(' ');
}

/**
 * Check the length, the country and the check digits of a cleaned IBAN.
 * Returns the error, or null if there is none.
 */
export function checkIban(
  value: string,
  country: string,
  length: number,
): exceptions.ValidationError | null {
  if (value.length !== length) {
    return new exceptions.InvalidLength();
  }
  if (!/^[A-Z]{2}\d+$/.test(value)) {
    return new exceptions.InvalidFormat();
  }
  if (!value.startsWith(country)) {
    return new exceptions.InvalidComponent();
  }
  if (mod97CheckDigits(value.slice(4) + country) !== value.slice(2, 4)) {
    return new exceptions.InvalidChecksum();
  }

  return null;
}
