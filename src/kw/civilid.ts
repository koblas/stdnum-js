/**
 * Civil number (الرقم المدني, Kuwaiti Civil ID number).
 *
 * The Public Authority for Civil Information (PACI) gives this number to every
 * person who lives in Kuwait, citizen or not. It is on the Civil ID card, and in
 * the passport of a Kuwaiti citizen. A person who needs a tax identification
 * number uses this number.
 *
 * It has 12 digits. The first digit is the century of birth: 2 for 1900 to 1999
 * and 3 for 2000 to 2099. The next six digits are the date of birth, as year,
 * month and day. Four serial digits follow. The last digit is a check digit.
 *
 * PACI doesn't publish how the check digit is calculated. The rule below is the
 * one that other software uses. It also fits all ten Kuwaiti numbers that were
 * found in the public sanctions lists of the United Nations, the United Kingdom
 * and the United States.
 *
 * Check digit:
 *
 * The check digit is the last digit. Multiply the first eleven digits by 2, 1, 6,
 * 3, 7, 9, 10, 5, 8, 4 and 2, and add the results. Divide the sum by 11 and
 * subtract the remainder from 11. The result is the check digit. When the result
 * is 10 or 11, no check digit fits, and the number is rejected. A valid number
 * therefore never ends with 0.
 *
 * Sources
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/kuwait-tin.pdf
 *     (12 digits with the date of birth, from the Ministry of Finance)
 *   https://github.com/django/django-localflavor/blob/master/localflavor/kw/utils.py
 *     (the first digit and the calculation)
 *   https://prakhar.me/articles/kuwait-civil-id-checksum/
 *     (the calculation)
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { isValidDateCompactYYYYMMDD, strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

const CENTURIES: Record<string, string> = { '2': '19', '3': '20' };

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Kuwaiti Civil ID Number',
  localName: 'الرقم المدني',
  abbreviation: 'Civil ID',
  examples: ['200010100001', '300022900004'],
  formats: ['nnnnnnnnnnnn'],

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
    if (value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [first, yymmdd] = strings.splitAt(value, 1, 7);
    const century = CENTURIES[first];

    if (!century || !isValidDateCompactYYYYMMDD(`${century}${yymmdd}`, true)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [front, check] = strings.splitAt(value, 11);

    const sum = weightedSum(front, {
      weights: [2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2],
      modulus: 11,
    });

    // 10 and 11 have two digits, so they never equal the check digit
    if (String(11 - sum) !== check) {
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
