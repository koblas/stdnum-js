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
 * Source
 *    https://es.wikipedia.org/wiki/Identificaci%C3%B3n_tributaria
 *    https://www.listasal.info/articulos/nit-el-salvador.shtml
 *    https://tramitesyrequisitos.com/el-salvador/nit/#Estructura_del_NIT
 *    https://www.svcommunity.org/forum/programacioacuten/como-calcular-digito-verificador-del-dui-y-nit/msg951882/#msg951882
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
  examples: ['06140507071048'],
  formats: ['nnnn-nnnnnn-nnn-n'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 4, -4, -1).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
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
