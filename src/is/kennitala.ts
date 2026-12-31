/**
 * Kennitala (Icelandic personal and organization identity code).
 *
 * The number is DDMMYY (40 is added to the day for organizations), two
 * random digits, a check digit and a century digit (9 for 1900-1999, 0 for
 * 2000-2099).
 *
 * System IDs (kerfiskennitala), for individuals who are not in the population
 * register, start with 8 or 9 in their new form. They have ten digits and hold
 * no birth date. The registry says that they are not check-digit tested and
 * that all digits after the first are random, so the last digit is not a
 * century. The registry's 2021 briefing gives a first digit of 8 or 9, its
 * English page only 8; both are accepted here. The English page also says that
 * the change, planned for 1 November 2021, was postponed indefinitely.
 *
 * Differs from python-stdnum: since 14 December 2026 personal kennitalas are
 * issued without a calculated check digit, so the check digit is only verified
 * for organisations (first digit 4 to 7). System IDs starting with 8 or 9 are
 * accepted; python-stdnum only allows a first digit of 0 to 7. See
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * The 9th digit is the check digit. It is only tested for organizations. Those
 * are the numbers where the first two digits, the day plus 40, are more than
 * 40 and the first digit is not 8 or 9. Personal numbers and system IDs are
 * not tested.
 *
 * Multiply the first 8 digits, in order, by the weights 3, 2, 7, 6, 5, 4, 3
 * and 2. Add the results, and add the 9th digit to the sum. Divide the total
 * by 11. The number passes when the remainder is 0. The last digit, the
 * century, takes no part.
 *
 * To work out the check digit, divide the sum of the first 8 results by 11 and
 * take the remainder. A remainder of 0 gives the check digit 0. For a
 * remainder from 2 to 10, the check digit is 11 minus the remainder. A
 * remainder of 1 would need a check digit of 10, so no such number passes.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#305): Accept system IDs starting with 8 or 9.
 * - 2026-12-27, 1.18.0 (#301): Accept personal numbers without a check digit.
 * - 2026-11-10, 1.16.0 (#252): Require century digit 9 or 0.
 * - 2021-03-21, 0.2.14 (80ae779): Added.
 *
 * Source
 *   https://www.skra.is/library/Samnyttar-skrar-/Folk/eg-i-thjodskra/Kynning_uppl%C3%BDsingafundur_mai2021.pdf
 *   https://www.skra.is/english/people/my-registration/id-numbers/system-id-number/
 *   https://www.skra.is/folk/eg-i-thjodskra/um-kennitolur/kennitolur-an-vartolu/
 *   https://en.wikipedia.org/wiki/Icelandic_identification_number
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/is_/kennitala.py
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { isValidDate, strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Icelandic Identity Code',
  localName: 'Kennitala',
  examples: ['4504013150'],
  formats: ['nnnnnn-nnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 6).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    // System IDs (kerfiskennitala): the other nine digits are random
    if (value[0] === '8' || value[0] === '9') {
      return {
        isValid: true,
        compact: value,
        isIndividual: true,
        isCompany: false,
      };
    }

    const [dd, mm, yy, , centry] = strings.splitAt(value, 2, 4, 6, 9);
    // The last digit is the century: 9 for the 1900s, 0 for the 2000s
    if (centry !== '9' && centry !== '0') {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const dayValue = parseInt(dd, 10);
    const isOrg = dayValue > 40;
    const day = dayValue > 40 ? String(dayValue - 40).padStart(2, '0') : dd;
    const year = centry === '9' ? `19${yy}` : `20${yy}`;

    if (!isValidDate(year, mm, day)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    if (isOrg) {
      const sum = weightedSum(value, {
        modulus: 11,
        weights: [3, 2, 7, 6, 5, 4, 3, 2, 1, 0],
      });

      if (sum !== 0) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: !isOrg,
      isCompany: isOrg,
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
