/**
 * HETU (Henkilötunnus, Finnish personal identity code).
 *
 * See https://www.vaestorekisterikeskus.fi/default.aspx?id=45 for how the check
 * character is calculated. See
 * https://tarkistusmerkit.teppovuori.fi/tarkmerk.htm#hetu1 for the history.
 *
 * Individual numbers run from 002 to 899. Numbers from 900 to 999 are used for
 * test data and temporary codes, which aren't real identity codes, so they are
 * rejected.
 *
 * Birth dates in the future are rejected; python-stdnum only checks that the
 * date exists. See https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * The last character is the check character. It can be a digit or a letter.
 * Take the 6 digits of the birth date and the 3 digits of the individual
 * number. Leave out the century character between them. Read the 9 digits as
 * one number. Divide it by 31 and take the remainder. The remainder, from 0 to
 * 30, picks the check character from this row, counting from 0:
 *
 *   0123456789ABCDEFHJKLMNPRSTUVWXY
 *
 * A remainder of 0 to 9 gives that digit. A remainder of 10 gives A, 16 gives
 * H and 30 gives Y. The letters G, I, O, Q and Z are not used.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#312): Reject individual numbers 900 to 999.
 * - 2026-11-10, 1.16.0 (#227): Reject individual numbers 000 and 001.
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2023-07-04, 1.6.10 (d93f572): Accept the century signs Y, X, W, V, U, B, C,
 *   D, E and F.
 * - 2021-01-06, 0.2.6 (48eeb2b): Added.
 *
 * Source
 *   https://dvv.fi/en/personal-identity-code
 *   https://web.archive.org/web/20241210154830/https://www.vero.fi/en/positivecreditregister/for-software-developers/stakeholder-testing/instructions-on-the-anonymisation-of-test-data/
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { isValidDate, strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const CHECK_ALPHA = '0123456789ABCDEFHJKLMNPRSTUVWXY';
const CENTURY: Record<string, string> = {
  '+': '18',
  '-': '19',
  Y: '19',
  X: '19',
  W: '19',
  V: '19',
  U: '19',
  A: '20',
  B: '20',
  C: '20',
  D: '20',
  E: '20',
  F: '20',
};
const VALID_CENTURY = Object.keys(CENTURY);

const impl: Validator = {
  name: 'Finnish Personal Identity Code',
  localName: 'Henkilötunnus',
  abbreviation: 'HETU',
  examples: ['131052-308T', '131022B3082', '131052X308T'],
  formats: ['nnnnnn-nnnc', 'nnnnnnannnc'],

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
    if (value.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const [front, , back, check2] = strings.splitAt(value, 6, 7, -1);
    if (
      !strings.isdigits(front) ||
      !strings.isdigits(back) ||
      !CHECK_ALPHA.includes(check2)
    ) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!VALID_CENTURY.includes(value[6])) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [dd, mm, yy, century, person, check] = strings.splitAt(
      value,
      2,
      4,
      6,
      7,
      10,
    );
    if (!isValidDate(`${CENTURY[century]}${yy}`, mm, dd, true)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    // For historical reasons individual numbers start at 002. Numbers from 900
    // are for test data and temporary codes.
    const individual = parseInt(person, 10);
    if (individual < 2 || individual >= 900) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const checkable = `${dd}${mm}${yy}${person}`;
    if (CHECK_ALPHA[parseInt(checkable, 10) % CHECK_ALPHA.length] !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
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
