/**
 * VAT registration number (الرقم الضريبي, Saudi Arabian VAT number).
 *
 * The Zakat, Tax and Customs Authority (ZATCA) gives this number to businesses
 * registered for VAT. It has 15 digits. The first and the last digit are 3.
 *
 * The first ten digits are the taxpayer's tax identification number (TIN): one
 * digit for the Gulf state, a serial number of eight digits and a check digit.
 * An 11th digit of 1 marks a VAT group.
 *
 * ZATCA says that the TIN has a check digit, but doesn't publish the
 * calculation. The rule below was worked out by Mohamed Abdelbaky from numbers
 * that companies have published. It fits 200 of the 202 numbers he collected,
 * and no other weights fit those 200. One of the other two is a proven typing
 * mistake, and the other one looks like one.
 *
 * Made-up numbers in ZATCA's own guides and test tools, such as
 * 310122393500003 in the guideline below, can have a wrong check digit. They are
 * rejected.
 *
 * Check digit:
 *
 * The check digit is the 10th digit. Multiply the first nine digits by 3, 5, 7,
 * 13, 17, 19, 23, 29 and 31, and add the results. Divide the sum by 11 and
 * subtract the remainder from 11. The result is the check digit, and 11 becomes
 * 0. None of the 200 numbers has the check digit 0 or gives the result 10, so it
 * is not known how ZATCA treats them. The library accepts 0 in both cases.
 *
 * History:
 *
 * - 2026-12-29, 1.19.0 (#334): Added.
 *
 * Sources
 *   https://zatca.gov.sa/en/E-Invoicing/Introduction/Guidelines/Documents/E-invoicing-Detailed-Technical-Guideline.pdf
 *     (15 digits, the first and the last are 3, the 11th marks a VAT group)
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/saudi-arabia-tin.pdf
 *     (the structure of the TIN)
 *   https://github.com/Mabdelbaky1-lab/saudi-vat-check
 *     (the calculation, and the numbers with their sources)
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Saudi Arabian VAT Registration Number',
  localName: 'الرقم الضريبي',
  abbreviation: 'VAT',
  examples: ['300535787600003', '310339245200003'],
  formats: ['nnnnnnnnnnnnnnn'],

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
    if (value.length !== 15) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value[0] !== '3' || value[14] !== '3') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [front, check] = strings.splitAt(value, 9, 10);

    const sum = weightedSum(front, {
      weights: [3, 5, 7, 13, 17, 19, 23, 29, 31],
      modulus: 11,
    });

    if (String(((11 - sum) % 11) % 10) !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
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
