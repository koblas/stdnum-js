/**
 * UPI (Unique Product Identifier, ISO 4914).
 *
 * The UPI identifies over-the-counter derivative products. It has 12 characters:
 * the prefix QZ, nine characters that identify the product and a check character
 * (ISO 7064 MOD 31,30). Vowels and the letter Y aren't used.
 *
 * Source
 *   https://www.iso.org/standard/80506.html
 *   https://www.anna-dsb.com/upi-/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/upi.py
 */

import * as exceptions from '../exceptions';
import * as strings from '../util/strings';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const ALPHABET = '0123456789BCDFGHJKLMNPQRSTVWXZ';
const MODULUS = ALPHABET.length;

// ISO 7064 MOD 31,30: the whole value, check character included, gives 1
function checksum(value: string): number {
  return [...value].reduce(
    (acc, c) =>
      ((((acc === 0 ? MODULUS : acc) * 2) % (MODULUS + 1)) +
        ALPHABET.indexOf(c)) %
      MODULUS,
    MODULUS / 2,
  );
}

const impl: Validator = {
  name: 'Unique Product Identifier',
  localName: 'Unique Product Identifier',
  abbreviation: 'UPI',
  examples: ['QZK12RNSP6P6', 'QZDXL66WTF3C'],
  formats: ['aacccccccccc'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return value;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if ([...value].some(c => !ALPHABET.includes(c))) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!value.startsWith('QZ')) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (checksum(value) !== 1) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
      isCompany: false,
    };
  },
};

export const {
  name,
  localName,
  abbreviation,
  examples,
  formats,
  validate,
  format,
  compact,
} = impl;
