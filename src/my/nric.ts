/**
 * NRIC No. (Malaysian National Registration Identity Card Number).
 *
 * The NRIC No. is the unique identifier issued to Malaysian citizens and
 * permanent residents.
 *
 * The number has 12 digits in three sections. The first 6 digits are the birth
 * date. The next two digits are the birth place, and four more digits follow.
 * The last digit shows the person's gender: odd numbers for males and even
 * numbers for females.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#250): Reject birth place code 70.
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2020-12-29, 0.2.0 (c629ac1): Added.
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { isValidDateCompactYYMMDD, strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -*');
}

const UNASSIGNED = [
  '00',
  '17',
  '18',
  '19',
  '20',
  '69',
  '70',
  '73',
  '80',
  '81',
  '94',
  '95',
  '96',
  '97',
];

const impl: Validator = {
  name: 'Malaysian National Registration Identity Card Number',
  localName: 'National Registration Identity Card Number',
  abbreviation: 'NRIC No.',
  examples: ['770305021234'],
  formats: ['nnnnnn-nn-nnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 6, 8).join('-');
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

    const [bdate, place] = strings.splitAt(value, 6, 8);

    if (!isValidDateCompactYYMMDD(bdate, true)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (UNASSIGNED.includes(place)) {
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
