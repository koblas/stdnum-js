/**
 * BIR (Board of Inland Revenue file number, Trinidad and Tobago tax number).
 *
 * The Board of Inland Revenue gives the number to people, companies,
 * partnerships and trusts that deal with it for tax. Taxpayers must apply for
 * one. The number never expires and is not used again for someone else.
 *
 * The number has 10 digits. It has no check digit, and nothing in it shows
 * whether it belongs to a person or a company.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://www.ird.gov.tt/BIR_number
 *   https://www.finance.gov.tt/services/income-tax/applying-for-bir-file-and-paye-number/
 *   https://taxdo.com/resources/global-tax-id-validation-guide/trinidad-and-tobago
 *   https://tin-check.com/en/trinidad-and-tobago/
 *   https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Trinidad-and-Tobago-TIN.pdf
 *
 * PERSON / ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^\d{10}$/;

const impl: Validator = {
  name: 'Board of Inland Revenue Number',
  localName: 'Board of Inland Revenue file number',
  abbreviation: 'BIR',
  examples: ['1234567890'],
  formats: ['nnnnnnnnnn'],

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

    if (value.length !== 10) {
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
