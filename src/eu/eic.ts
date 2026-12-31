/**
 * EIC (Energy Identification Code).
 *
 * The code identifies companies and objects in the European electricity and
 * gas market. It has 16 characters: two for the issuing office, a letter for
 * the kind of object, 12 for the object itself and a check character. All but
 * the check character may be a minus sign, except the letter for the kind:
 *
 *   A substation, T tie-line, V location, W resource, X party, Y area and
 *   Z measurement point
 *
 * The kind isn't checked by python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#314): Added.
 *
 * Source
 *   https://eepublicdownloads.entsoe.eu/clean-documents/EDI/Library/EIC_Reference_Manual_Release_5_5.pdf
 *     (chapters 4.2 and 5)
 *   https://eepublicdownloads.entsoe.eu/clean-documents/EDI/Library/cim_based/EIC_Data_Exchange_IG_v1.2.pdf
 *     (check character)
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-';

const impl: Validator = {
  name: 'European Energy Identification Code',
  localName: 'Energy Identification Code',
  abbreviation: 'EIC',
  examples: ['10X168Y4E6H0041Z'],
  formats: ['cccccccccccccccc'],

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
    if (value.length !== 16) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^[0-9A-Z-]{15}[0-9A-Z]$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!'ATVWXYZ'.includes(value[2])) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const sum = weightedSum(value.slice(0, 15), {
      alphabet: ALPHABET,
      weights: [16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2],
      modulus: 37,
    });

    if (ALPHABET[(37 - sum) % 37] !== value[15]) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
      isCompany: value[2] === 'X',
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
