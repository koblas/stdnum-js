/**
 * QID (الرقم الشخصي, Qatari personal number).
 *
 * This is the number of a person on the Qatari ID card. Citizens have the card, and
 * so do people from other countries who have a residence permit. A person without a
 * business also uses it as tax identification number.
 *
 * It has 11 digits. The first digit is the century of birth: 2 for 1900 to 1999 and
 * 3 for 2000 and later. The next two digits are the year of birth. Three digits for
 * the nationality follow, such as 634 for Qatar. They are the international
 * (ISO 3166-1) number of the country. The last five digits are a serial number.
 *
 * Some numbers are reported to start with 9. The reason isn't published. The
 * library accepts these numbers too.
 *
 * No check digit is known, so a number with a typing mistake can be valid here. The
 * nationality is not checked either, because there may be codes that aren't a
 * country's.
 *
 * History:
 *
 * - 2026-12-30, 1.19.0 (#345): Added.
 *
 * Sources
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/qatar-tin.pdf
 *     (who uses the number as tax identification number)
 *   https://learn.microsoft.com/en-us/purview/sit-defn-qatari-id-card-number
 *     (the parts of the number, without a check digit)
 *   https://www.dohaguides.com/qatar-id-number/
 *     (the meaning of the parts, and the numbers that start with 9 in the comments)
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { isValidDateCompactYYYYMMDD, strings } from '../util';
import { Validator, ValidateReturn } from '../types';

const CENTURIES: Record<string, string> = { '2': '19', '3': '20' };

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Qatari Personal Number',
  localName: 'الرقم الشخصي',
  abbreviation: 'QID',
  examples: ['20063400000', '30035600000'],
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
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [first, yy] = strings.splitAt(value, 1, 3);
    const century = CENTURIES[first];

    if (!century && first !== '9') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (century && !isValidDateCompactYYYYMMDD(`${century}${yy}0101`, true)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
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
