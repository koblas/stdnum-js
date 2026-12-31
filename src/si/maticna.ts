/**
 * Matična številka poslovnega registra (Slovenian business register number).
 *
 * The number has 10 characters: a six-digit serial number, a check digit and
 * three characters for the business unit. The unit is 000 for the business
 * itself, so the number is often written with only the first 7 digits. The unit
 * starts with a letter once a business has more than 999 units.
 *
 * The check digit is 11 minus the weighted sum modulo 11, with 10 written as 0.
 * Serial numbers where the remainder is 0 are not issued.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#310): Added.
 *
 * Source
 *   https://www.uradni-list.si/glasilo-uradni-list-rs/vsebina/2006-01-5175
 *   https://pisrs.si/pregledPredpisa?id=URED7599
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, error] = strings.cleanUnicode(input, ' .');

  // Unit 000 is the business itself
  return [
    value.length === 10 && value.endsWith('000') ? value.slice(0, 7) : value,
    error,
  ];
}

const maticnaRe = /^\d{7}([0-9A-Z]\d{2})?$/;

const impl: Validator = {
  name: 'Slovenian Business Register Number',
  localName: 'Matična številka poslovnega registra',
  abbreviation: 'Matična številka',
  examples: ['9331310', '9331310255', '9331310A00'],
  formats: ['nnnnnnn', 'nnnnnnncnn'],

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
    if (value.length !== 7 && value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!maticnaRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check] = strings.splitAt(value, 6, 7);
    const sum = weightedSum(front, {
      modulus: 11,
      weights: [7, 6, 5, 4, 3, 2],
    });

    if (sum === 0 || String((11 - sum) % 10) !== check) {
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
