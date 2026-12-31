/**
 * Identity Number (Mispar Zehut, מספר זהות, Israeli identity number).
 *
 * The identity number (Mispar Zehut, מספר זהות) is issued at birth to Israeli
 * citizens. The number has nine digits and includes a check digit.
 *
 * History:
 *
 * - 2026-12-31 (#357): Change the English name from "Israeli Identify Number"
 *   to "Israeli Identity Number".
 * - 2020-12-30, 0.2.4 (7a69689): Added.
 *
 * Source
 *   https://en.wikipedia.org/wiki/National_identification_number#Israel
 *   https://en.wikipedia.org/wiki/Israeli_identity_card
 *   https://he.wikipedia.org/wiki/מספר_זהות_(ישראל)
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { luhnChecksumValidate } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Israeli Identity Number',
  localName: 'Mispar Zehut, מספר זהות',
  examples: ['39337423'],
  formats: [
    'nnnnnnnn-n',
    'nnnnnnn-n',
    'nnnnnn-n',
    'nnnnn-n',
    'nnnn-n',
    'nnn-n',
    'nn-n',
    'n-n',
  ],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, -1).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length > 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (!luhnChecksumValidate(value.padStart(9, '0'))) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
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
