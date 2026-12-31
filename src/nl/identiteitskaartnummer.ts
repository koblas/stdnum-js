/**
 * Identiteitskaartnummer (Dutch identity card number).
 *
 * The number identifies the card, not the holder. The holder is identified by
 * the BSN, see nl/bsn. The number has 9 characters: two letters, six letters or
 * digits, and a digit. The letter O is never used. The digit 0 is only found on
 * older cards. There is no check digit. Passports use the same format.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#310): Added.
 *
 * Source
 *   https://www.rvig.nl/sites/default/files/2023-02/Kenmerkenbrochure%20identiteitskaart%20model%202021.pdf
 *   https://www.rvig.nl/sites/default/files/2023-02/Kenmerkenbrochure%20paspoorten%20en%20identiteitskaarten%20model%202014%20NL.pdf
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const cardRe = /^[A-Z]{2}[0-9A-Z]{6}\d$/;

const impl: Validator = {
  name: 'Dutch Identity Card Number',
  localName: 'Identiteitskaartnummer',
  abbreviation: 'ID-kaartnummer',
  examples: ['SPECI2014', 'XR1001R58'],
  formats: ['aaccccccn'],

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
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!cardRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value.includes('O')) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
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
