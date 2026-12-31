/**
 * TIN (U.S. Taxpayer Identification Number).
 *
 * Any of the numbers that the IRS uses to identify a taxpayer: an SSN, ITIN,
 * EIN, PTIN or ATIN. The compact form doesn't always say which one it is: most
 * nine digit numbers fit both a person (SSN, ITIN or ATIN) and an EIN. Then both
 * isIndividual and isCompany are true, and format() uses the form for a person.
 *
 * This differs from python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 * - 2020-11-28, 0.0.9 (ec19033): Added.
 *
 * Source
 *   https://www.irs.gov/individuals/international-taxpayers/taxpayer-identification-numbers-tin
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/united-states-tin.pdf
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import * as atin from './atin';
import * as ein from './ein';
import * as itin from './itin';
import * as ptin from './ptin';
import * as ssn from './ssn';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, '- ');
}

// In the order in which format() tries them
const KINDS: Validator[] = [ssn, itin, atin, ein, ptin];

const impl: Validator = {
  name: 'U.S. Taxpayer Identification Number',
  localName: 'Taxpayer Identification Number',
  abbreviation: 'TIN',
  examples: ['123456789', '040001234', 'P12345678'],
  formats: ['nnn-nn-nnnn', 'nn-nnnnnnn', 'annnnnnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);
    const kind = KINDS.find(k => k.validate(value).isValid);

    return kind ? kind.format(value) : value;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^[P\d]\d{8}$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    let isIndividual = false;
    let isCompany = false;

    KINDS.forEach(kind => {
      const result = kind.validate(value);

      if (result.isValid) {
        isIndividual = isIndividual || result.isIndividual;
        isCompany = isCompany || result.isCompany;
      }
    });

    if (!isIndividual && !isCompany) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    return { isValid: true, compact: value, isIndividual, isCompany };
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
