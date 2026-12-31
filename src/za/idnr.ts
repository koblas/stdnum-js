/**
 * ID number (South African Identity Document number).
 *
 * The South African ID number is issued to individuals in South Africa. The
 * number has 13 digits. It holds the person's date of birth and gender, and
 * whether the person is a citizen (0), a permanent resident (1) or a refugee
 * (2).
 *
 * History:
 *
 * - 2026-12-31 (#363): Accept ID numbers of refugees.
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2020-12-29, 0.1.7 (3e3299f): Added.
 *
 * Source
 *   https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/South-Africa-TIN.pdf
 *   https://en.wikipedia.org/wiki/South_African_identity_card
 *   https://www.dha.gov.za/index.php/identity-documents2
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, isValidDateCompactYYMMDD } from '../util';
import { Validator, ValidateReturn } from '../types';
import { luhnChecksumValidate } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'South African Identity Document Number',
  localName: 'Identity Document Number',
  abbreviation: 'IDNR',
  examples: ['7503305044089'],
  formats: ['nnnnnnnnnnnnn'],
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
    if (value.length !== 13) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [bdate, gender, , citizen] = strings.splitAt(value, 6, 7, 10, 11);

    if (!'012'.includes(citizen)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!strings.isdigits(gender)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    if (!isValidDateCompactYYMMDD(bdate, true)) {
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
