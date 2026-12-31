/**
 * V-number (Vinnutal, Faroe Islands tax number).
 *
 * In the Faroe Islands, the TIN of a legal person is the V number issued by the
 * Faroese Tax Administration. A person who runs a business can also have one. The
 * numbers are issued one after another, and don't show who the holder is.
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2026-12-28, 1.18.2 (#329): Set the local name to "Vinnutal".
 * - 2026-08-01, 1.12.5 (#161): Strip FO country prefix via cleanUnicode.
 * - 2023-07-07, 1.9.2 (fd01b81): Added.
 *
 * Source
 *   https://taks.fo/en/business/vinnuskrain/about-vinnuskrain
 *   https://www.taks.fo/fo/borgari/bolkar/at-stovna-virki/
 *   https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Faroe-islands-TIN.pdf
 *
 * ENTITY/PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.', 'FO');
}

// const validRe = /^[PCGQV]{1}00[A-Z0-9]{8}$/;

// const ALPHABET = '0123456789X';

const impl: Validator = {
  name: 'Vinnutal',
  localName: 'Vinnutal',
  abbreviation: 'VN',
  examples: ['623857'],
  formats: ['nnnnnn'],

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
    if (value.length !== 6) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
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
