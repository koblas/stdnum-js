/**
 * Emirates ID number (رقم الهوية, United Arab Emirates identity card number).
 *
 * This is the number of a person on the UAE identity card. Citizens and residents
 * from other countries both have the card. A person keeps the same number for
 * life.
 *
 * It has 15 digits, written as `784-1945-1234567-0`. The first three digits are
 * 784, the international code of the UAE. The next four are often the holder's
 * year of birth, but not always, so they say nothing certain about the age. Seven
 * random digits follow. The last digit is a verification number.
 *
 * The office that issues the card doesn't publish how the last digit is
 * calculated. Other software uses the Luhn check digit, but developers have
 * reported cards that don't fit it. So the last digit is not checked, and a
 * number with a typing mistake can be valid here.
 *
 * History:
 *
 * - 2026-12-29, 1.19.0 (#339): Added.
 *
 * Sources
 *   https://www.khaleejtimes.com/uae/emirates-id-number-can-never-be-modified
 *     (the parts of the number, from the office that issued it in 2016)
 *   https://designsystem.gov.ae/docs/patterns/emirates-id-input
 *     (how the number is written)
 *   https://learn.microsoft.com/en-us/purview/sit-defn-uae-identity-card-number
 *     (software that uses the Luhn check digit)
 *   https://gist.github.com/geordee/e51d111426de675c0c0f8503c2003047
 *     (reports of cards that don't fit it, in the comments)
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'United Arab Emirates Identity Card Number',
  localName: 'رقم الهوية',
  abbreviation: 'EID',
  examples: ['784194512345670'],
  formats: ['nnn-nnnn-nnnnnnn-n'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3, 7, 14).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 15) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!value.startsWith('784')) {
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
