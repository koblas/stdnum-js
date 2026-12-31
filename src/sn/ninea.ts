/**
 * NINEA (Numéro d'Identification Nationale des Entreprises et Associations,
 * Senegalese tax number).
 *
 * The NINEA has 7 or 9 digits, the last one a check digit. It is often followed
 * by a three-character tax code (COFI). The code has the tax status (0 to 2), a
 * letter for the tax center and a digit for the legal form, where 1 is an
 * individual.
 *
 * No official description of the check digit was found. The rule comes from
 * python-stdnum, and all the numbers in its tests follow it.
 *
 * History:
 *
 * - 2026-12-31 (#365): Use made-up numbers in examples and tests.
 * - 2026-12-27, 1.18.0 (#309): Added.
 *
 * Source
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/sn/ninea.py
 *   https://nkac-audit.com/comprendre-le-ninea-votre-guide-de-lecture-simplifie/
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -/,');
}

const nineaRe = /^(\d{7}|\d{9})$/;
const cofiRe = /^[012][A-HJ-NP-WZ]\d$/;

// Split off the COFI, if there is one
function split(value: string): [string, string] {
  if (value.length <= 9) {
    return [value, ''];
  }
  const [ninea, cofi] = strings.splitAt(value, -3);

  return [ninea, cofi];
}

const impl: Validator = {
  name: 'Senegalese Business and Association Number',
  localName:
    "Numéro d'Identification Nationale des Entreprises et Associations",
  abbreviation: 'NINEA',
  examples: ['1234567', '12345672G2', '123456784', '1234567842L1'],
  formats: ['nnnnnnn', 'nnnnnnnnn', 'nnnnnnn nan', 'nnnnnnnnn nan'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return split(value).join(' ').trim();
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    const [ninea, cofi] = split(value);

    if (ninea.length !== 7 && ninea.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!nineaRe.test(ninea)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (cofi !== '' && !cofiRe.test(cofi)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const sum = weightedSum(ninea, {
      modulus: 10,
      weights: [1, 2],
    });

    if (sum !== 0) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: cofi.endsWith('1'),
      isCompany: !cofi.endsWith('1'),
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
