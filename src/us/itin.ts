/**
 * ITIN (U.S. Individual Taxpayer Identification Number).
 *
 * The IRS issues the number to people who need a taxpayer number but can't get
 * a Social Security Number. It has nine digits and starts with 9. The fourth and
 * fifth digits are 50-65, 70-88, 90-92 or 94-99. There is no check digit.
 *
 * python-stdnum doesn't accept 50-65, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://www.irs.gov/pub/irs-pdf/p4757.pdf
 *   https://www.irs.gov/irm/part3/irm_03-021-263r
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, '- ');
}

// 89 and 93 are kept for other programs (93 is for ATINs)
const GROUPS = /^(5\d|6[0-5]|7\d|8[0-8]|9[0-24-9])$/;

const impl: Validator = {
  name: 'U.S. Individual Taxpayer Identification Number',
  localName: 'Individual Taxpayer Identification Number',
  abbreviation: 'ITIN',
  examples: ['912903456'],
  formats: ['nnn-nn-nnnn'],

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

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value[0] !== '9' || !GROUPS.test(value.slice(3, 5))) {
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
