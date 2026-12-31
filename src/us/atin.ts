/**
 * ATIN (U.S. Adoption Taxpayer Identification Number).
 *
 * The IRS issues this temporary number for a child whose adoption is pending and
 * who can't get a Social Security Number yet. It has nine digits, starts with 9,
 * and has 93 as its fourth and fifth digits. There is no check digit.
 *
 * python-stdnum accepts any nine digits, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://www.irs.gov/irm/part3/irm_03-013-040
 *   https://www.irs.gov/pub/irs-pdf/p1345.pdf
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, '- ');
}

const impl: Validator = {
  name: 'U.S. Adoption Taxpayer Identification Number',
  localName: 'Adoption Taxpayer Identification Number',
  abbreviation: 'ATIN',
  examples: ['912933456'],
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
    if (value[0] !== '9' || value.slice(3, 5) !== '93') {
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
