/**
 * BN (Canadian Business Number).
 *
 * A Business Number (BN) is a 9-digit identification number for businesses
 * issued by the Canada Revenue Agency for tax purposes. The 9-digit number can
 * be followed by two letters (program identifier) and 4 digits (reference
 * number) to form a program account (or BN15).
 *
 * The program identifier shows the kind of account:
 *
 *   CT - Fuel charge
 *   DT - Digital services tax
 *   LT - Luxury tax
 *   PT - Global minimum tax
 *   RA - Children's special allowances
 *   RC - Corporation income tax
 *   RD - Excise duty
 *   RE - Excise tax and special levies
 *   RG - Air travellers security charge
 *   RM - Import and export
 *   RN - Insurance premium tax
 *   RP - Payroll deductions
 *   RR - Registered charities
 *   RT - GST/HST
 *   RU - Underused housing tax
 *   RZ - Information returns
 *   ZA - Canada emergency rent subsidy
 *
 * Differs from python-stdnum, which accepts fewer program identifiers. See
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-30, 1.19.1 (#349): Accept charity and other program accounts,
 *   require RT for GST.
 * - 2020-11-23, 0.0.9 (cd2f5b7): Added.
 *
 * Source:
 *   https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/business-registration/business-number-program-account/need-program-accounts.html
 *   https://www.canada.ca/en/revenue-agency/services/about-canada-revenue-agency-cra/direct-deposit/business.html
 *   https://www.canada.ca/en/revenue-agency/services/charities-giving/charities/operating-a-registered-charity/registration-number.html
 *   https://www.ic.gc.ca/app/scr/cc/CorporationsCanada/fdrlCrpSrch.html?locale=en_CA/
 *
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { luhnChecksumValidate } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const PROGRAM_IDENTIFIERS = [
  'CT',
  'DT',
  'LT',
  'PT',
  'RA',
  'RC',
  'RD',
  'RE',
  'RG',
  'RM',
  'RN',
  'RP',
  'RR',
  'RT',
  'RU',
  'RZ',
  'ZA',
];

const impl: Validator = {
  name: 'Canadian Business Number',
  localName: 'Business Number',
  abbreviation: 'BN',
  examples: ['123026635RC0001', '123026635'],
  formats: ['nnnnn nnnn aa nnnn', 'nnnnn nnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    if (value.length === 15) {
      return strings.splitAt(value, 5, 9, 11).join(' ');
    }
    return strings.splitAt(value, 5).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 9 && value.length !== 15) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const [front, rest] = strings.splitAt(value, 9);
    if (!strings.isdigits(front)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!luhnChecksumValidate(front)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    if (rest) {
      const [a, b] = strings.splitAt(rest, 2);

      if (!PROGRAM_IDENTIFIERS.includes(a)) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
      if (!strings.isdigits(b)) {
        return { isValid: false, error: new exceptions.InvalidFormat() };
      }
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
