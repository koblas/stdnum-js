/**
 * BSN (Burgerservicenummer, the Dutch citizen identification number).
 *
 * The BSN identifies one person. It replaced the sofinummer and is issued to
 * each Dutch national. The number has up to nine digits, because leading zeros
 * are often left out, and it includes a check digit.
 *
 * Check digit:
 *
 * The last digit is the check digit. A number of 8 digits first gets a 0 in
 * front, so that it has 9 digits. Multiply the first 8 digits, in order, by
 * the weights 9, 8, 7, 6, 5, 4, 3 and 2. Add the results. Divide the sum by 11
 * and take the remainder. The remainder must equal the last digit. A remainder
 * of 10 cannot be written as one digit, so no such number passes.
 *
 * History:
 *
 * - 2022-07-05, 1.4.2 (72162dd): Stop padding a short number with zeros to 9
 *   digits.
 * - 2021-03-28, 0.3.0 (6167700): Added.
 *
 * Source:
 *   https://en.wikipedia.org/wiki/National_identification_number#Netherlands
 *   https://nl.wikipedia.org/wiki/Burgerservicenummer
 *   http://www.burgerservicenummer.nl/
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

function checksum(value: string): boolean {
  const nineCharValue = value.padStart(9, '0');
  const sum = weightedSum(nineCharValue, {
    weights: [9, 8, 7, 6, 5, 4, 3, 2, -1],
    modulus: 11,
  });
  return sum === 0;
}

const impl: Validator = {
  name: 'Dutch Citizen Identification Number',
  localName: 'Burgerservicenummer',
  abbreviation: 'BSN',
  examples: ['111222333', '40645678'],
  formats: ['nnnn.nn.nnn', 'nnnn.nn.nn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 4, 6).join('.');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (![8, 9].includes(value.length)) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!checksum(value)) {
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
