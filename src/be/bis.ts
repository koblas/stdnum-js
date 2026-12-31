/**
 * The BIS (Belgian Number for Foreigners) is an identifier for individuals such
 * as cross-border workers who do not have a Belgian National Number. It has the
 * same format as the Belgian National Number, but the month digits are
 * increased. They are increased by 40 if the sex of the person was known when
 * the number was assigned, and by 20 if not.
 *
 * Check digit:
 *
 * The last 2 digits are the check digits. They are checked the same way as
 * be/nn, after the month is brought back to a normal month.
 *
 * Read the first 9 digits as one number. For a person born in 2000 or later,
 * write a 2 in front of the 9 digits first, which gives a number of 10 digits.
 * Divide the number by 97 and take the remainder. Subtract the remainder from
 * 97. The result, written with 2 digits, is the check digits. The result is
 * always between 01 and 97, so 00, 98 and 99 never pass.
 *
 * The number holds only the last 2 digits of the birth year. So the library
 * tries both centuries: the 9 digits alone for a year from 1900 to 1999, and
 * the 9 digits with the 2 in front for a year from 2000 on. The number passes
 * when one of the two gives the check digits.
 *
 * A century is tried only when it gives a birth date that is a real date and is
 * not in the future. To find the date, the library takes 20 from the month
 * digits (digits 3 and 4). When that does not give a month from 00 to 12, the
 * library takes 40 from the month digits. When the month is 00, or the day is
 * 00, the birth date is not fully known. Then a century is tried when its year
 * has started.
 *
 * History:
 *
 * - 2022-07-13, 1.4.4 (580a0a5): Added.
 *
 * Source
 *  https://fr.wikipedia.org/wiki/Numéro_de_registre_national (Numéro de sécurité sociale)
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import {
  validStructure,
  validChecksum,
  toDateArray,
} from './personIdentifierHelpers';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

function toDob(firstSix: string): string {
  const [y, m, d] = toDateArray(firstSix).map(s => parseInt(s, 10));
  const adjustedDateArrays = [
    [y, m - 20, d],
    [y, m - 40, d],
  ];
  // Allow 0 because a 0 month indicates an unknown DOB.
  const dobArray =
    adjustedDateArrays.find(ada => ada[1] >= 0 && ada[1] <= 12) || [];
  return dobArray.map(n => `${n}`.padStart(2, '0')).join('');
}

const impl: Validator = {
  name: 'Belgian Number for Foreigners',
  localName: 'Numéro BIS',
  abbreviation: 'BIS',
  examples: ['85470003344'],
  formats: ['nnnnnnnnnnn'],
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
    const number = impl.compact(input);

    if (!strings.isdigits(number) || parseInt(number, 10) <= 0) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (number.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!validStructure(number, toDob)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (!validChecksum(number, toDob)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: number,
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
