/**
 * Orgnr (Organisasjonsnummer, Norwegian organization number).
 *
 * Every company and organization gets the number when it is entered in the
 * Central Coordinating Register for Legal Entities. It is also the tax number.
 * One that is registered for VAT adds the letters MVA after the number.
 *
 * The number has 9 digits, and the last one is a check digit. New numbers
 * start with 8 or 9. The first digit is not checked.
 *
 * History:
 *
 * - 2021-03-29, 0.3.0 (b815ac0): Added.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/norway-tin.pdf
 *   https://nn.wikipedia.org/wiki/Organisasjonsnummer
 *   https://no.wikipedia.org/wiki/Organisasjonsnummer
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -/');
}

const impl: Validator = {
  name: 'Norwegian Organization Number',
  localName: 'Organisasjonsnummer',
  abbreviation: 'Orgnr',
  examples: ['988077917'],
  formats: ['nnn nnn nnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3, 6).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const sum = weightedSum(value, {
      weights: [3, 2, 7, 6, 5, 4, 3, 2, 1],
      modulus: 11,
    });

    if (sum !== 0) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
      isCompany: true,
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
