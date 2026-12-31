/**
 * IBAN (Norwegian International Bank Account Number).
 *
 * The number has NO, two check digits and the 11 digits of the national account
 * number (see kontonr.ts), which has its own check digit.
 *
 * Check digits 00, 01 and 99 are rejected, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * The number has two checks. Both must pass.
 *
 * The first check is on the two IBAN check digits, the 3rd and 4th characters.
 * Take the 11 digits of the account number. Write 2324 after them, which
 * stands for the letters NO (N is 23 and O is 24). Then write 00. Read the 17
 * digits as one number. Divide the number by 97 and take the remainder.
 * Subtract the remainder from 98. The result, written with two digits, is the
 * check digits. For example, 5 is written as 05.
 *
 * The second check is on the account number, the same way as no/kontonr. Its
 * check digit is the last digit of the IBAN. Multiply each of the first 10
 * digits of the account number by its weight, from left to right. The weights
 * are 6, 7, 8, 9, 4, 5, 6, 7, 8, 9. Add the products. Divide the sum by 11 and
 * take the remainder. A remainder from 0 to 9 is the check digit. An account
 * number with a remainder of 10 is never valid.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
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
