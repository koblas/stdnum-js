/**
 * n° TVA (taxe sur la valeur ajoutée, Monacan VAT number).
 *
 * For VAT purposes Monaco is treated as territory of France. The number is
 * also checked the same way as the French TVA, except that it is not based
 * on a French SIREN.
 *
 * The number can be written with the country code FR in front. It then has 13
 * characters. The two characters of the number itself can be FR too, so FR at
 * the start of an 11 character number is part of the number.
 *
 * Differs from python-stdnum, which rejects the 11 character form of a number
 * whose first two characters are FR. See
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * The number is checked the same way as fr/tva. The first two characters are
 * the check characters. The other 9 characters are digits, and in a Monacan
 * number the first three of them (characters 3 to 5) are always 000. Read
 * those 9 digits as one number.
 *
 * When both check characters are digits: divide the number by 97 and take the
 * remainder. Multiply the remainder by 3 and add 12. Divide the result by 97
 * and take the remainder again. This remainder, written with two digits, is
 * the check digits.
 *
 * When at least one check character is a letter: each character has a value. A
 * digit counts as its own value. The letters count from A = 10 in the order of
 * the alphabet, but I and O are not used. So H is 17, J is 18, N is 22, P is 23
 * and Z is 33. Call the value of the first character "first" and the value of
 * the second "second". Then work out one check value:
 *
 * - When the first character is a digit: first times 24, plus second, minus
 *   10.
 * - When the first character is a letter: first times 34, plus second, minus
 *   100.
 *
 * Divide the check value by 11. Keep both the whole part of the answer and the
 * remainder. Add the 9 digit number, 1 and the whole part. Divide that sum by
 * 11 and take the remainder. The number is valid when the two remainders are
 * equal.
 *
 * History:
 *
 * - 2027-01-01: Accept a number whose first two characters are FR, with and
 *   without the country code in front.
 * - 2021-03-26, 0.2.15 (53ff341): Added.
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { validate as frValidate } from '../fr/tva';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' ');

  if (err !== null) {
    return [value, err];
  }
  // FR is the country code only in front of a whole number. In an 11 character
  // value it is the two check characters of the number itself
  if (value.length === 13 && value.startsWith('FR')) {
    return [value.slice(2), null];
  }

  return [value, null];
}

const impl: Validator = {
  name: 'Monacan VAT Number',
  localName: "Numéro d'Identification à la Taxe sur la Valeur Ajoutée",
  abbreviation: 'n° TVA',
  examples: ['53000004605'],
  formats: ['ccnnnnnnnnn'],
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

    const r = frValidate(value);
    if (!r.isValid) {
      return r;
    }
    if (value.slice(2, 5) !== '000') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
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
