/**
 * IBAN (Norwegian International Bank Account Number).
 *
 * The number has NO, two check digits and the 11 digits of the national account
 * number (see kontonr.ts), which has its own check digit.
 *
 * Check digits 00, 01 and 99 are rejected, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Source
 *   https://bits.no/document/standard-for-account-number-in-the-norwegian-banking-community-ver10
 *
 * BANK
 */

import { checkIban, cleanIban, formatIban } from '../util/iban';
import { Validator, ValidateReturn } from '../types';
import * as kontonr from './kontonr';

const impl: Validator = {
  name: 'Norwegian International Bank Account Number',
  localName: 'Internasjonalt bankkontonummer',
  abbreviation: 'IBAN',
  examples: ['NO9386011117947'],
  formats: ['NOnn nnnn nnnn nnn'],

  compact(input: string): string {
    const [value, err] = cleanIban(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    return formatIban(input);
  },

  validate(input: string): ValidateReturn {
    const [value, cleanError] = cleanIban(input);
    const error = cleanError ?? checkIban(value, 'NO', 15);

    if (error) {
      return { isValid: false, error };
    }

    const account = kontonr.validate(value.slice(4));

    if (!account.isValid) {
      return { isValid: false, error: account.error };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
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
