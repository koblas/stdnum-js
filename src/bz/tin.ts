/**
 * TIN (Tax Identification Number, Belize tax number).
 *
 * The Belize Tax Service issues the number to people and businesses. People
 * usually apply for one when they start a job. Owners, directors and
 * shareholders of a business need one too. A person keeps the same number for
 * life.
 *
 * The number has 6 digits. A code of 2 digits can follow: 10 for a person, 13
 * or 66 for a company or other organization.
 *
 * The tax office also keeps a check digit for each number, but does not show
 * it to the taxpayer. So the check digit is not part of the number here, and
 * typing mistakes in the 6 digits are not caught.
 *
 * History:
 *
 * - 2020-11-24, 0.0.9 (05f575c): Added.
 *
 * Source
 *    https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Belize-TIN.pdf
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Belize Tax Identification Number',
  localName: 'Tax Identification Number',
  abbreviation: 'TIN',
  examples: ['00000510'],
  formats: ['nnnnnn-nn', 'nnnnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 6).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 6 && value.length !== 8) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    const [, code] = strings.splitAt(value, 6);

    if (code && !['10', '13', '66'].includes(code)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: code === '10',
      isCompany: code === '13' || code === '66',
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
