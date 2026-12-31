/**
 * MST (Mã số thuế, Vietnam tax number).
 *
 * The number has 10 digits. A branch has a 13 digit number, where the first ten
 * digits are the same as the parent company's.
 *
 * The first two digits are the code of the province where the business was
 * established. If an enterprise moves its head office from one province to
 * another, the MST stays the same. Codes start at 01, so 00 is rejected. This
 * differs from python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * The following seven digits are a sequential number from 0000001 to 9999999.
 *
 * The tenth digit is the check digit for the first nine digits. It is used to
 * verify that the number was typed correctly.
 *
 * The last three digits are optional. They are a sequence from 001 to 999 that
 * shows the branch of the enterprise. They are usually separated from the first
 * ten digits by a dash (-).
 *
 * Since 1 July 2025 individuals, households and household businesses use a 12
 * digit personal identification number (số định danh cá nhân) as their tax
 * number. It is the number of the individual, or of the head of the household
 * or business. People who have none, such as foreigners, still get a 10 digit
 * number. So a 10 digit number can belong to a person or to a company.
 *
 * The 12 digits are, in order:
 *
 * - 3 digits for the province or country where the birth was registered
 * - 1 digit for the century and sex: 0 and 1 for 1900-1999, 2 and 3 for
 *   2000-2099, and so on
 * - 2 digits for the year of birth
 * - 6 digits of a random number
 *
 * There is no check digit. The layout comes from Decree 137/2015, repealed
 * in 2024. No newer rule defines it.
 *
 * Differs from python-stdnum, which only accepts 10 and 13 digits. See
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2026-12-27, 1.18.0 (#308): Accept 12 digit personal identification numbers.
 * - 2020-12-30, 0.2.1 (43fc6fd): Added.
 *
 * Source
 *   https://english.luatvietnam.vn/law-on-tax-administration-no-108-2025-qh15-dated-december-10-2025-of-the-national-assembly-421539-doc1.html (Article 11)
 *   https://en.baochinhphu.vn/id-numbers-to-be-used-as-personal-tax-code-from-july-2025-111241230102120542.htm
 *   https://luatvietnam.vn/tin-phap-luat/y-nghia-12-chu-so-tren-the-can-cuoc-cong-dan-230-17670-article.html (the 12 digits)
 *   https://vi.wikipedia.org/wiki/Thuế_Việt_Nam#Mã_số_thuế_(MST)_của_doanh_nghiệp
 *   https://easyinvoice.vn/ma-so-thue/
 *   https://ub.com.vn/threads/huong-dan-tra-cuu-ma-so-thue-doanh-nghiep-moi-nhat.261393/
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

const impl: Validator = {
  name: 'Vietnamese Tax Number',
  localName: 'Mã số thuế',
  abbreviation: 'MST',
  examples: ['0100112437', '0312687878001', '001000012345'],
  formats: ['nnnnnnnnnn', 'nnnnnnnnnn-nnn', 'nnnnnnnnnnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    if (value.length === 12) {
      return value;
    }

    return strings.splitAt(value, 10).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (![10, 12, 13].includes(value.length)) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (value.length === 12) {
      const century = 19 + Math.floor(Number(value[3]) / 2);

      if (Number(`${century}${value.slice(4, 6)}`) > new Date().getFullYear()) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }

      return {
        isValid: true,
        compact: value,
        isIndividual: true,
        isCompany: false,
      };
    }

    const [province, sequence, check, suffix] = strings.splitAt(
      value,
      2,
      9,
      10,
    );

    if (sequence === '0000000' || suffix === '000' || province === '00') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const sum = weightedSum(value.slice(0, 9), {
      modulus: 11,
      weights: [31, 29, 23, 19, 17, 13, 7, 5, 3],
    });

    if (check !== String(10 - sum)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: value.length === 10,
      isCompany: true,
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
