/**
 * PIN (Fərdi İdentifikasiya Nömrəsidir, Azerbaijani Personal Identification
 * Number).
 *
 * The PIN identifies a person in Azerbaijan, and individuals who are not in
 * business use it in place of a tax number. It has 7 characters, letters and
 * digits. The PIN on the residence permit of a foreigner has 5 or 6. The letter
 * O is never used, only the digit 0.
 *
 * Source
 *   https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Azerbaijan-TIN.pdf
 *   https://migration.gov.az/en/fintelimat (residence permits)
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const pinRegexp = /^[0-9A-NP-Z]+$/;

const impl: Validator = {
  name: 'Azerbaijani Personal Identification Number',
  localName: 'Fərdi İdentifikasiya Nömrəsidir',
  abbreviation: 'PIN',
  examples: ['1AB2C3D', '1AB2C3', '1AB2C'],
  formats: ['ccccccc', 'cccccc', 'ccccc'],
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
    if (value.length < 5 || value.length > 7) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!pinRegexp.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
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
