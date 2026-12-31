/**
 * eID number (Belgian electronic identity card number).
 *
 * The number identifies the card, not the holder. The holder is identified by
 * the national number, see be/nn. The eID number has 12 digits, printed as
 * 000-0011032-71. The last two digits are check digits. Cards for foreign
 * residents have other formats, which aren't covered.
 *
 * Check digit:
 *
 * The last two digits are the check digits. Read the first 10 digits as one
 * number. Divide that number by 97 and take the remainder. The remainder,
 * written with two digits, is the check digits. For example, a remainder of 5
 * is written as 05. A remainder of 0 gives the check digits 97.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#310): Added.
 *
 * Source
 *   https://en.wikipedia.org/wiki/Belgian_identity_card
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./');
}

const impl: Validator = {
  name: 'Belgian Identity Card Number',
  localName: 'Identiteitskaartnummer / Numéro de carte d’identité',
  abbreviation: 'eID',
  examples: ['591234567829'],
  formats: ['nnn-nnnnnnn-nn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3, 10).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value) || /^0+$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check] = strings.splitAt(value, 10);

    if ((parseInt(front, 10) % 97 || 97) !== parseInt(check, 10)) {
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
