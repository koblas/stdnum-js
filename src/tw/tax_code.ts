/**
 * Tax Code
 *
 * Some individual taxpayers have neither a National ID Card Number nor a UI
 * Number. This is usually because they were not physically present in the
 * R.O.C., or only stayed there for a short period of time. They may make their
 * own Tax Code to use as their TIN. The Tax Code follows these rules:
 *
 * - For individuals of Mainland China area: a seven-digit code. It begins with
 *   9, followed by the last two numbers of the person's birth year and the four
 *   numbers of the person's birth month and day (mmdd).
 * - For all other individuals: a ten-digit code that begins with the person's
 *   date of birth (yyyymmdd), followed by the first two letters of the person's
 *   name on the passport.
 *
 * History:
 *
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2023-06-30, 1.6.4 (84e2279): Added.
 *
 * Sources:
 *   https://www.mof.gov.tw/Eng/download/16968
 *
 * PERSON
 */

import { ValidateReturn } from '../types';
import * as exceptions from '../exceptions';
import {
  isValidDateCompactYYMMDD,
  isValidDateCompactYYYYMMDD,
  strings,
} from '../util';

function clean(input: string) {
  return strings.cleanUnicode(input, ' -');
}

const impl = {
  abbreviation: '',
  localName: '',
  name: 'Tax Code',
  examples: ['9000503', '20000503AA'],
  formats: ['9nnnnnn', 'nnnnnnnnaa'],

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

    if (value.length !== 10 && value.length !== 7) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (value.length === 7) {
      const [lead, yymmdd] = strings.splitAt(value, 1);
      if (lead !== '9') {
        return { isValid: false, error: new exceptions.InvalidFormat() };
      }
      if (!strings.isdigits(yymmdd)) {
        return { isValid: false, error: new exceptions.InvalidFormat() };
      }
      if (!isValidDateCompactYYMMDD(yymmdd, true)) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
    } else {
      const [yyyymmdd, name] = strings.splitAt(value, 8);
      if (!isValidDateCompactYYYYMMDD(yyyymmdd, true)) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
      if (!/^[A-Z]+$/i.test(name)) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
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
export default impl;
