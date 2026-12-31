/**
 * IBAN (Código Internacional de Cuenta Bancaria, Spanish international bank
 * account number).
 *
 * The number has ES, two check digits and the 20 digits of the national account
 * number (see ccc.ts), which has its own check digits.
 *
 * Check digits 00, 01 and 99 are rejected, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * The number has two sets of check digits, and both must be right.
 *
 * The 3rd and 4th characters are the check digits of the IBAN. Take the 20
 * digits of the account number. Write 1428 after them, which stands for the
 * letters ES (E is 14 and S is 28). Then write 00 after that. Read the 26
 * digits as one number. Divide it by 97 and take the remainder. Subtract the
 * remainder from 98. The result, written with two digits, must equal the check
 * digits. The result is always from 02 to 98.
 *
 * The 20 digits of the account number are checked the same way as es/ccc. They
 * are the bank (4 digits), the branch (4), two check digits and the account
 * (10). Both check digits use these 10 weights, from left to right:
 *
 *   1, 2, 4, 8, 5, 10, 9, 7, 3, 6
 *
 * For the first check digit, write 00 in front of the 8 digits of the bank and
 * the branch. Multiply the 10 digits by the weights and add the results.
 * Divide the sum by 11 and take the remainder. A remainder of 0 gives the
 * check digit 0, and a remainder of 1 gives 1. For any other remainder, the
 * check digit is 11 minus the remainder.
 *
 * For the second check digit, do the same with the 10 digits of the account.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://www.caixabank.cat/deployedfiles/empresas/Estaticos/pdf/Transferenciasyficheros/q56.pdf
 *     (banking standard 56, sections 1 and 2.3)
 *
 * BANK
 */

import { checkIban, cleanIban, formatIban } from '../util/iban';
import { Validator, ValidateReturn } from '../types';
import * as ccc from './ccc';

const impl: Validator = {
  name: 'Spanish International Bank Account Number',
  localName: 'Código Internacional de Cuenta Bancaria',
  abbreviation: 'IBAN',
  examples: ['ES7712341234161234567890'],
  formats: ['ESnn nnnn nnnn nnnn nnnn nnnn'],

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
    const error = cleanError ?? checkIban(value, 'ES', 24);

    if (error) {
      return { isValid: false, error };
    }

    const account = ccc.validate(value.slice(4));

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
