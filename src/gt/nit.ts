/**
 * NIT (Número de Identificación Tributaria, Guatemala tax number).
 *
 * The Número de Identificación Tributaria (NIT) is the tax number of people and
 * legal entities in Guatemala. It doesn't show which of them the holder is. The
 * number has 2 to 12 characters. The last one is
 * the check digit (a digit or the letter K) and the rest are digits. Leading
 * zeros are usually left out. A hyphen usually separates the digits from the
 * check digit.
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2020-11-23, 0.0.9 (a508dff): Added.
 *
 * Source
 *    https://portal.sat.gob.gt/portal/descarga/6524/factura-electronica-fel/25542/fel-reglas-y-validaciones.pdf (page 58)
 *    https://portal.sat.gob.gt/portal/consulta-cui-nit/
 *    https://agn.gt/el-nit-y-el-dpi-seran-el-mismo-numero-respuestas-sobre-la-armonizacion-del-cui/ (people have one)
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const checkDigit = '0123456789K';

const impl: Validator = {
  name: 'Guatemala Tax Number',
  localName: 'Número de Identificación Tributaria',
  abbreviation: 'NIT',
  examples: ['39525503', '576937K', '71080'],
  formats: [
    'nnnnnnn-c',
    'nnnnnn-c',
    'nnnn-c',
    'nnnnnnnn-c',
    'nnnnn-c',
    'nnn-c',
    'nnnnnnnnn-c',
    'nn-c',
    'nnnnnnnnnn-c',
    'n-c',
    'nnnnnnnnnnn-c',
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
    if (value.length < 2 || value.length > 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    const [front, check] = strings.splitAt(value, -1);
    if (!strings.isdigits(front)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!checkDigit.includes(check)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const sum =
      (11 -
        weightedSum(front, {
          reverse: true,
          weights: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
          modulus: 11,
        })) %
      11;
    if (check !== checkDigit[sum]) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
