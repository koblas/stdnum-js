/**
 * NIF (Numéro d'Immatriculation Fiscale, French tax identification number).
 *
 * The NIF is a 13-digit number. The French tax authorities issue it to people
 * for tax reporting. NIF stands for Numéro d'Immatriculation Fiscale, Numéro
 * d'Identité Fiscale or Numéro d'Identification Fiscale. The number is also
 * known as numéro fiscal de référence or SPI (Simplification des Procédures
 * d'Identification).
 *
 * Check digit:
 *
 * The last 3 digits are the check number. Read the first 10 digits as one
 * number. Divide it by 511 and take the remainder. Write the remainder with 3
 * digits, with zeros in front when it is shorter. The result is the check
 * number.
 *
 * History:
 *
 * - 2023-07-04, 1.6.9 (606600a): Require the first digit to be 0, 1, 2 or 3.
 * - 2023-06-24, 1.5.3 (a2094d5): Reject a number of all zeros.
 * - 2023-06-22, 1.5.2 (78663e7): Check the check digits.
 * - 2021-01-06, 0.2.6 (a13347b): Added.
 *
 * Source
 *   https://ec.europa.eu/taxation_customs/tin/tinByCountry.html
 *   https://fr.wikipedia.org/wiki/Numéro_d%27Immatriculation_Fiscale#France
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'French Tax Identification Number',
  localName: "Numéro d'Immatriculation Fiscale",
  abbreviation: 'NIF',
  examples: ['3023217600053'],
  formats: ['nn nn nnn nnn nnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 2, 4, 7, 10).join(' ');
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

    const [prefix, check] = strings.splitAt(value, 10);
    const pvalue = parseInt(prefix, 10);

    if (!'0123'.includes(value[0])) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    // A zero value is not a valid value
    if (pvalue === 0) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    if (String(pvalue % 511).padStart(3, '0') !== check) {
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
