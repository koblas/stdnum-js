/**
 * NIT (Número de Identificación Tributaria, El Salvador tax number).
 *
 * The number has 14 digits. It is usually written in four groups separated by
 * hyphens to make it easier to read, like XXXX-XXXXXX-XXX-X.
 *
 * The first four digits are the code of a municipality. For natural persons it
 * is the municipality of birth. For juridical persons it is the municipality of
 * establishment. The NIT of an El Salvador national begins with either 0 or 1,
 * and the NIT of a foreigner begins with 9.
 *
 * The following six digits are a date in the format DDMMYY, where DD is the
 * day, MM is the month, and YY is the year. For a natural person it is the date
 * of birth. For a juridical person it is the establishment date. For example,
 * XXXX-051180-XXX-X is November 5 1980.
 *
 * The next 3 digits are a sequential number.
 *
 * The last digit is the check digit, which is used to verify that the number
 * was typed correctly.
 *
 * Since a reform of November 2021, the number of the ID card (DUI) is the NIT of
 * adult Salvadorans. It has 8 digits and a check digit, like XXXXXXXX-X.
 * Companies, minors and foreigners keep the 14 digits.
 *
 * Differs from python-stdnum, which only accepts the 14 digit NIT. See
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * The check digit is the last digit. It is calculated from the first 13
 * digits. Multiply each of those digits by its weight, from left to right, and
 * add the products. The 3-digit sequential number (digits 11 to 13) decides
 * which weights are used.
 *
 * If the sequential number is 100 or lower, the weights are 14, 13, 12, 11,
 * 10, 9, 8, 7, 6, 5, 4, 3, 2. Divide the sum by 11 and take the remainder. A
 * remainder from 0 to 9 is the check digit. A remainder of 10 gives the check
 * digit 0.
 *
 * If the sequential number is higher than 100, the weights are 2, 7, 6, 5, 4,
 * 3, 2, 7, 6, 5, 4, 3, 2. Divide the sum by 11 and take the remainder.
 * Subtract the remainder from 11. A result from 1 to 9 is the check digit. A
 * result of 10 or 11 gives the check digit 0.
 *
 * The DUI has a different rule. Multiply its first 8 digits by 9, 8, 7, 6, 5,
 * 4, 3, 2, from left to right, and add the products. Divide the sum by 10 and
 * take the remainder. Subtract the remainder from 10. A result from 1 to 9 is
 * the check digit. A result of 10 gives the check digit 0. The office that
 * issues the card does not publish this rule.
 *
 * History:
 *
 * - 2026-12-31 (#353): Accept DUI numbers.
 * - 2026-08-01, 1.12.6 (#155): Align the check digit calculation with
 *   python-stdnum.
 * - 2020-11-27, 0.0.9 (874f0ff): Added.
 *
 * Source
 *    https://es.wikipedia.org/wiki/Identificaci%C3%B3n_tributaria
 *    https://www.listasal.info/articulos/nit-el-salvador.shtml
 *    https://tramitesyrequisitos.com/el-salvador/nit/#Estructura_del_NIT
 *    https://www.svcommunity.org/forum/programacioacuten/como-calcular-digito-verificador-del-dui-y-nit/msg951882/#msg951882
 *    https://www.asamblea.gob.sv/node/11734
 *    https://www.csj.gob.sv/wp-content/uploads/2022/03/09.03.2022-Indicaciones-relativas-a-la-homologacion-del-DUI-y-NIT-boletin-01.pdf
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -');

  if (err !== null) {
    return [value, err];
  }
  if (value.startsWith('SV')) {
    return [value.slice(2), err];
  }

  return [value, err];
}

const impl: Validator = {
  name: 'El Salvador Tax Number',
  localName: 'Número de Identificación Tributaria',
  abbreviation: 'NIT',
  examples: ['06140507071048', '000000000'],
  formats: ['nnnn-nnnnnn-nnn-n', 'nnnnnnnn-n'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    if (value.length === 9) {
      return strings.splitAt(value, 8).join('-');
    }

    return strings.splitAt(value, 4, -4, -1).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length === 9) {
      if (!strings.isdigits(value)) {
        return { isValid: false, error: new exceptions.InvalidFormat() };
      }

      const [front, check] = strings.splitAt(value, 8);
      const sum =
        (10 -
          weightedSum(front, {
            weights: [9, 8, 7, 6, 5, 4, 3, 2],
            modulus: 10,
          })) %
        10;

      if (check !== String(sum)) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }

      return {
        isValid: true,
        compact: value,
        isIndividual: true,
        isCompany: false,
      };
    }
    if (value.length !== 14) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!['0', '1', '9'].includes(value[0])) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    let sum;
    const [front, check] = strings.splitAt(value, 13);

    if (value.slice(10, 13) <= '100') {
      sum =
        weightedSum(front, {
          weights: [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2],
          modulus: 11,
        }) % 10;
    } else {
      sum =
        ((11 -
          weightedSum(front, {
            weights: [2, 7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
            modulus: 11,
          })) %
          11) %
        10;
    }

    if (check !== String(sum)) {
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
