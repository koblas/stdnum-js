/**
 * NIFp (Numéro d'Identification Fiscale Permanent, Guinea tax number).
 *
 * The number has 9 digits. It is usually written in three groups separated by
 * hyphens, which makes it easier to read. The first eight digits are assigned
 * in a pseudorandom way. The last digit is the check digit.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the English name from "Numéro d'Identification
 *   Fiscale Permanent" to "Guinea Tax Number". Set the local name to "Numéro
 *   d'Identification Fiscale Permanent".
 * - 2023-07-06, 1.8.0 (fcc935f): Added.
 *
 * Source
 *   https://dgi.gov.gn/wp-content/uploads/2022/09/N%C2%B0-12-Cahier-de-Charges-NIF-p.pdf
 *
 * ENTITY/PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { luhnChecksumValidate } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Guinea Tax Number',
  localName: "Numéro d'Identification Fiscale Permanent",
  abbreviation: 'NIFP',
  examples: ['693770885'],
  formats: ['nnn-nnn-nnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3, 6).join('-');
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

    if (!luhnChecksumValidate(value)) {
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
