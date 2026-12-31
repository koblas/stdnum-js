/**
 * BRN (사업자 등록 번호, South Korea Business Registration Number).
 *
 * The district tax office in the local jurisdiction issues the Business
 * Registration Number for tax purposes. The number has 10 digits: the tax
 * office number (3 digits), the type of business (2 digits), a serially
 * assigned value (4 digits) and a single check digit.
 *
 * The type of business shows who the holder is. 01 to 79 and 90 to 99 are for a
 * person who runs a business. 81 to 89 are for companies and other organizations.
 * 80 can be either.
 *
 * The check digit is verified. python-stdnum does not check it. Of the 231
 * real-world numbers in python-stdnum's tests, 228 pass. See
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * The check digit is the 10th digit. Multiply the first 9 digits, from left
 * to right, by the weights 1, 3, 7, 1, 3, 7, 1, 3, 5. Add the products. Then
 * multiply the 9th digit by 5 again, divide by 10, drop the part after the
 * decimal point, and add that to the sum. Divide the sum by 10 and take the
 * remainder. Subtract the remainder from 10. The result is the check digit. A
 * result of 10 gives 0.
 *
 * History:
 *
 * - 2026-12-31 (#387): Mark the business number of a person as a person.
 * - 2020-12-29, 0.2.0 (1b43554): Added.
 *
 * Source
 *   https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1386&mi=2448 (type of business)
 *   https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Korea-TIN.pdf
 *   https://www.oppadu.com/formulas/business-registration-number-check/ (check digit)
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'South Korean Business Registration Number',
  localName: '사업자 등록 번호',
  abbreviation: 'BRN',
  examples: ['1168200276'],
  formats: ['nnn-nn-nnnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3, 5).join('-');
  },

  /**
   * BRN (사업자 등록 번호, South Korea Business Registration Number).
   */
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

    const [head, mid, end, check] = strings.splitAt(value, 3, 5, 9);

    if (parseInt(head, 10) < 101) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (mid === '00') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (end === '0000') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const sum = weightedSum(value.slice(0, 9), {
      modulus: 10,
      weights: [1, 3, 7, 1, 3, 7, 1, 3, 5],
    });
    const extra = Math.floor((parseInt(end[3], 10) * 5) / 10);
    if (String((10 - ((sum + extra) % 10)) % 10) !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: !(mid >= '81' && mid <= '89'),
      isCompany: mid >= '80' && mid <= '89',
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
