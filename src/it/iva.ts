/**
 * P.IVA (Partita Imposta sul Valore Aggiunto, Italian VAT number).
 *
 * The number has 11 digits. The first 7 identify the company. The next 3 are the
 * code of the province: 001 to 100, 120, 121, 888 or 999. The last one is a check
 * digit, which is checked with the Luhn algorithm.
 *
 * History:
 *
 * - 2021-03-22, 0.2.14 (930a532): Added.
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { luhnChecksumValidate } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -:', 'IT');
}

const impl: Validator = {
  name: 'Italian VAT Number',
  localName: 'Partita Imposta sul Valore Aggiunto',
  abbreviation: 'P.IVA',
  examples: ['00743110157'],
  formats: ['nnnnnnnnnnn'],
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
    if (value.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    const code = parseInt(value.slice(7, 10), 10);
    if (!(code >= 1 && code <= 100) && ![120, 121, 888, 999].includes(code)) {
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
