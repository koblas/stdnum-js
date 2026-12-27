/**
 * TIN (Tax Identification Number).
 *
 * Since 1 January 2026 people and companies have a 13 digit Tax ID, issued by
 * the Nigeria Revenue Service and the Joint Revenue Board. The 10 digit TIN
 * from before is still accepted, for older records.
 *
 * Source
 *   https://taxid.nrs.gov.ng/
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/nigeria-tin.pdf
 *   https://taxid.pro/docs/countries/nigeria
 *   https://taxdo.com/resources/global-tax-id-validation-guide/nigeria
 *   https://www.firs.gov.ng/individual-income-tax
 *   https://apps.firs.gov.ng/tinverification/
 *
 * PERSON / ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^(\d{10}|\d{13})$/;

const impl: Validator = {
  name: 'Tax Identification Number',
  localName: 'Tax Identification Number',
  abbreviation: 'TIN',
  examples: ['1234567890', '1234567890123'],
  formats: ['nnnnnnnnnn', 'nnnnnnnnnnnnn'],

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

    if (value.length !== 10 && value.length !== 13) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const match = value.match(idRegexp);
    if (!match) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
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
