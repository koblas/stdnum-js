/**
 * TIN (Tax Identification Number).
 *
 * Since 1 January 2026 people and companies have a 13 digit Tax ID, issued by
 * the Nigeria Revenue Service and the Joint Revenue Board. The two kinds of TIN
 * from before are still accepted, for older records:
 *
 *  - 10 digits, issued by the Joint Tax Board (JTB).
 *  - 8 digits, a hyphen and 0001 (12345678-0001), issued by the Federal Inland
 *    Revenue Service (FIRS) to companies, the armed forces, the police and
 *    diplomats. Some unofficial sites call the last part a branch code, but the
 *    OECD sheet only describes 0001, so other values are rejected.
 *
 * History:
 *
 * - 2026-12-28, 1.18.1 (#323): Accept the company TIN issued by FIRS.
 * - 2026-12-28, 1.18.1 (#320): Accept the 13 digit Tax ID.
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://taxid.nrs.gov.ng/
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/nigeria-tin.pdf (JTB and FIRS formats, section II)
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

const idRegexp = /^(\d{10}|\d{12}|\d{13})$/;

const impl: Validator = {
  name: 'Tax Identification Number',
  localName: 'Tax Identification Number',
  abbreviation: 'TIN',
  examples: ['1234567890', '123456780001', '1234567890123'],
  formats: ['nnnnnnnnnn', 'nnnnnnnn-0001', 'nnnnnnnnnnnnn'],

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
      return strings.splitAt(value, 8).join('-');
    }

    return value;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }

    if (![10, 12, 13].includes(value.length)) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const match = value.match(idRegexp);
    if (!match) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (value.length === 12 && !value.endsWith('0001')) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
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
