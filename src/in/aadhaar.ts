/**
 * Aadhaar (Indian digital resident personal identity number)
 *
 * Aadhaar is a unique 12 digit identity number.
 * Indian citizens, non-residents passport holders of India and resident foreign
 * nationals can get one. The Unique Identification Authority of India (UIDAI)
 * issues the number.
 *
 * Aadhaar has 12 digits. The last digit is a check digit calculated with the
 * Verhoeff algorithm. The numbers are generated in a random, non-repeating
 * sequence and do not begin with 0 or 1.
 *
 * History:
 *
 * - 2023-07-10, 1.9.8 (90932e9): Reject a number that reads the same backwards.
 * - 2020-12-29, 0.2.0 (a92d1d3): Added.
 *
 * Source
 *   https://web.archive.org/web/20140611025606/http://uidai.gov.in/UID_PDF/Working_Papers/A_UID_Numbering_Scheme.pdf
 *   https://en.wikipedia.org/wiki/Aadhaar
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { verhoeffValidate } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Indian Digital Resident Personal Identity Number',
  localName: 'Aadhaar',
  examples: ['234123412346'],
  formats: ['nnnn nnnn nnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 4, 8).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value[0] === '0' || value[0] === '1') {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value.split('').reverse().join('') === value) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (!verhoeffValidate(value)) {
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
