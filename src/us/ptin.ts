/**
 * PTIN (U.S. Preparer Tax Identification Number).
 *
 * The IRS issues the number to people who prepare tax returns for a fee. It is
 * the letter P and eight digits, from P00000001 to P99999998. There is no check
 * digit.
 *
 * python-stdnum also accepts all zeros and all nines, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://www.irs.gov/irm/part2/irm_02-003-063 (P and eight digits)
 *   https://www.irs.gov/irm/part3/irm_03-012-220r (range)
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
  name: 'U.S. Preparer Tax Identification Number',
  localName: 'Preparer Tax Identification Number',
  abbreviation: 'PTIN',
  examples: ['P12345678'],
  formats: ['annnnnnnn'],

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
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^P\d{8}$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value === 'P00000000' || value === 'P99999999') {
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
