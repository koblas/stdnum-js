/**
 * TVA (taxe sur la valeur ajoutée, Luxembourgian VAT number).
 *
 * The n° TVA (Numéro d'identification à la taxe sur la valeur ajoutée) is
 * used for tax purposes in Luxembourg. The number has 8 digits. The last two
 * are check digits.
 *
 * Check digit:
 *
 * The last two digits are the check digits. Read the first 6 digits as one
 * number. Divide it by 89 and take the remainder. The remainder, written with
 * two digits, must equal the check digits. The check digits are always from 00
 * to 88.
 *
 * History:
 *
 * - 2021-03-25, 0.2.15 (ff660e7): Added.
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' :-.', 'LU');
}

const impl: Validator = {
  name: 'Luxembourgian VAT Number',
  localName: "Numéro d'Identification à la Taxe sur la Valeur Ajoutée",
  abbreviation: 'n° TVA',
  examples: ['15027442'],
  formats: ['nnn nnn nn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3, 6).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 8) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check] = strings.splitAt(value, -2);

    if (parseInt(front, 10) % 89 !== parseInt(check, 10)) {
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
