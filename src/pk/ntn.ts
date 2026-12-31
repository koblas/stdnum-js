/**
 * NTN (National Tax Number, Pakistani tax number).
 *
 * The Federal Board of Revenue gives the number to a company or an association
 * of persons when it registers for tax online. It is on the tax registration
 * certificate.
 *
 * A person does not get a number of this kind. A person uses the 13 digits of
 * the national identity card (CNIC), or a passport number when they live
 * abroad and have no card.
 *
 * The number has 7 digits. Only the length and the digits are checked.
 *
 * Source
 *    https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Pakistan-TIN.pdf
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Pakistani National Tax Number',
  localName: 'National Tax Number',
  abbreviation: 'NTN',
  examples: ['1234567'],
  formats: ['nnnnnnn'],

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
    if (value.length !== 7) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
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
