/**
 * NIN (رقم الهوية, Saudi Arabian national ID and residence permit number).
 *
 * This is the number of a person in the records of the Ministry of Interior. It
 * has 10 digits. The first digit is the type of holder: 1 for a Saudi citizen and
 * 2 for a resident from another country. A citizen's number is on the national ID
 * card. A resident's number is on the residence permit, called iqama (إقامة).
 *
 * The next eight digits are a serial number, and the last one is a check digit.
 * The number says nothing about the birth date or the sex of the holder.
 *
 * The ministry also gives numbers starting with 3, 5 or 6 to visitors and
 * pilgrims. Those are not national ID or residence permit numbers, so they are
 * rejected. Companies have numbers starting with 7. That number is the Unified
 * National Number (see sa/unn).
 *
 * The ministry gives the calculation of the check digit only on request. The
 * Luhn check digit is what other software uses for this number. It also fits the
 * company numbers of the same scheme: all 37 banks in the Saudi Central Bank's
 * list pass. No numbers of people were used to test it.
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
 *   https://rulebook.sama.gov.sa/en/node/2420
 *     (the Saudi Central Bank's description of the scheme)
 *   https://learn.microsoft.com/en-us/purview/sit-defn-saudi-arabia-national-id
 *     (10 digits; it doesn't mention a check digit)
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { luhnChecksumValidate } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Saudi Arabian National ID or Residence Permit Number',
  localName: 'رقم الهوية',
  abbreviation: 'NIN',
  examples: ['1000000008', '2000000006'],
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
    if (value[0] !== '1' && value[0] !== '2') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!luhnChecksumValidate(value)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
