/**
 * EPIC (Electoral Photo Identity Card, Indian Voter ID).
 *
 * The Electoral Photo Identity Card (EPIC) is an identity document. The
 * Election Commission of India (ECI) issues it only to Indian citizens who have
 * reached the age of 18.
 *
 * Each EPIC has a unique identifier of 10 letters and digits, known as the EPIC
 * number or Voter ID number.
 *
 * Every EPIC number begins with a Functional Unique Serial Number (FUSN), a 3
 * letter code that is unique to each Assembly Constituency. The FUSN is
 * followed by a 6 digit serial number and 1 check digit. The check digit is
 * calculated from the serial number with the Luhn algorithm.
 *
 * History:
 *
 * - 2023-07-10, 1.9.8 (90932e9): Added.
 *
 * Source
 *   https://en.wikipedia.org/wiki/Voter_ID_(India)
 *   https://www.adrindia.org/node/96683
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

const validRe = /^[A-Z]{3}[0-9]{7}$/;

const impl: Validator = {
  name: 'Electoral Photo Identity Card',
  localName: '',
  abbreviation: 'EPIC',
  examples: ['WKH1186253'],
  formats: ['aaannnnnnn'],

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

    if (!validRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [, front] = strings.splitAt(value, 3);

    if (!luhnChecksumValidate(front)) {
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
