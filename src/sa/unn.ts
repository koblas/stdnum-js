/**
 * Unified National Number (الرقم الوطني الموحد, Saudi Arabian company number).
 *
 * This number identifies a company or another organization in all its dealings
 * with the government. It replaces the commercial registration number. It has
 * 10 digits and starts with 7, so it is also called the "700 number".
 *
 * It uses the scheme of the Ministry of Interior for 10-digit numbers: one digit
 * for the type of holder, a serial number of eight digits and a check digit. The
 * same scheme gives citizens and residents their numbers.
 *
 * The ministry doesn't publish how the check digit is calculated. The Luhn
 * check digit fits the numbers of all 37 banks in the Saudi Central Bank's
 * list. It also fits every number that was tried from the list of the Saudi
 * Food and Drug Authority.
 *
 * Check digit:
 *
 * The check digit is the last digit. Double the 1st, 3rd, 5th, 7th and 9th
 * digits. When a result has two digits, add them together. Add these results,
 * the other four digits and the check digit. The total must be a multiple of 10.
 *
 * History:
 *
 * - 2026-12-29, 1.19.0 (#334): Added.
 *
 * Sources
 *   https://rulebook.sama.gov.sa/en/node/10194 (10 digits, starts with 7)
 *   https://rulebook.sama.gov.sa/en/node/2420
 *     (the scheme, where 7 is the type of companies and government bodies)
 *   https://www.sama.gov.sa/en-US/Supervision/LicenseEntities/Pages/LicensedBanks.aspx
 *     (the numbers of the banks)
 *   https://www.sfda.gov.sa/en/licensed-establishments-list
 *     (the numbers of other companies)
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

const impl: Validator = {
  name: 'Saudi Arabian Unified National Number',
  localName: 'الرقم الوطني الموحد',
  abbreviation: 'UNN',
  examples: ['7000018668', '7001460414'],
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
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value[0] !== '7') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!luhnChecksumValidate(value)) {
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
