/**
 * BC PHN (British Columbia Personal Health Number).
 *
 * The PHN is a unique, numerical, lifetime identifier. It identifies an
 * individual client or patient who has had any interaction with the British
 * Columbia health system. It is assigned to and used by only one person and is
 * never assigned to any other person. Having a PHN does not mean a person is
 * eligible for health care services in BC, and it says nothing about the
 * person's benefit status.
 *
 * The PHN has 10 digits. The first digit is always 9 and the last digit is a
 * MOD-11 check digit.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the abbreviation from "BC_BHN" to "BC PHN".
 * - 2025-01-19, 1.11.0 (45db8c2): Added.
 *
 * Source:
 *   https://www2.gov.bc.ca/gov/content/health/health-drug-coverage/msp/bc-residents/personal-health-identification
 *   https://www2.gov.bc.ca/assets/gov/health/practitioner-pro/software-development-guidelines/conformance-standards/vol-4b-app-rules-pcr.pdf
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';
import { isdigits, splitAt } from '../util/strings';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'British Columbia Personal Health Number',
  localName: 'British Columbia Personal Health Number',
  abbreviation: 'BC PHN',
  examples: ['9698658215'],
  formats: ['nnnn nnn nnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return splitAt(value, 4, 7).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (value[0] !== '9') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [, front, check] = strings.splitAt(value, 1, -1);

    const sum = weightedSum(front, {
      weights: [2, 4, 8, 5, 10, 9, 7, 3],
      modulus: 11,
    });

    if (String((11 - sum) % 11) !== check) {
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
