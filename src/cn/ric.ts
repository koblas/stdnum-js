/**
 * RIC No. (Chinese Resident Identity Card Number).
 *
 * The RIC No. is the unique identifier issued to residents of China (PRC).
 *
 * The number has 18 characters in four sections. The first 6 digits give the
 * resident's location. The next 8 digits give the resident's date of birth in
 * the form YYYYMMDD. The next 3 digits are the order code, which tells apart
 * people with the same date of birth and address code. Men get odd numbers and
 * women get even numbers. The final
 * character is the check digit, which can be X.
 *
 * Only the province (first 2 digits) of the location code is checked, against
 * the GB/T 2260 province codes. python-stdnum also checks the full 6 digit
 * county code against a dated list.
 *
 * People from Hong Kong, Macau and Taiwan who live in mainland China can get a
 * residence permit with a number of this kind. Its location code is 810000,
 * 820000 or 830000.
 *
 * Birth dates in the future are rejected; python-stdnum only checks that the
 * date exists. See
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-31 (#372): Accept residence permits of people from Taiwan.
 * - 2026-11-10, 1.16.0 (#233): Check the province code.
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2020-12-29, 0.1.6 (71d2906): Added.
 *
 * Source
 *   https://www.gov.cn/zhengce/content/2018-08/19/content_5314865.htm (article 3: residence permits)
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/cn/ric.py
 *   https://zh.wikipedia.org/wiki/中华人民共和国行政区划代码
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';
import { isValidDateCompactYYYYMMDD } from '../util/isValidDate';

// GB/T 2260 province codes (71 Taiwan, 81 Hong Kong, 82 Macau), and 83 for
// people from Taiwan with a residence permit
// prettier-ignore
const PROVINCES = new Set([
  '11', '12', '13', '14', '15', '21', '22', '23', '31', '32', '33', '34',
  '35', '36', '37', '41', '42', '43', '44', '45', '46', '50', '51', '52',
  '53', '54', '61', '62', '63', '64', '65', '71', '81', '82',
  '83',
]);

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'Chinese Resident Identity Card Number',
  localName: '居民身份证',
  abbreviation: 'RIC No',
  examples: ['360426199101010071'],
  formats: ['nnnnnnnnnnnnnnnnnc'],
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
    if (value.length !== 18) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    const [front, check] = strings.splitAt(value, 17);
    if (!strings.isdigits(front)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (!isValidDateCompactYYYYMMDD(front.substring(6, 14), true)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const checkValue = weightedSum(front, {
      weights: [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2],
      modulus: 11,
    });

    const digit = '10X98765432'[checkValue];

    if (check !== digit) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }
    if (!PROVINCES.has(front.slice(0, 2))) {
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
