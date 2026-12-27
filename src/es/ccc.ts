/**
 * CCC (Código Cuenta Cliente, Spanish bank account number).
 *
 * The number has 20 digits: the bank (4), the branch (4), two check digits and
 * the account (10). The first check digit covers the bank and the branch, the
 * second one the account. It is also the part of a Spanish IBAN after the first
 * four characters. Whether the bank exists isn't checked.
 *
 * Source
 *   https://www.caixabank.cat/deployedfiles/empresas/Estaticos/pdf/Transferenciasyficheros/q56.pdf
 *     (banking standard 56, section 2.3)
 *
 * BANK
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

function checkDigit(digits: string): string {
  const sum = weightedSum(digits, {
    weights: [1, 2, 4, 8, 5, 10, 9, 7, 3, 6],
    modulus: 11,
  });

  // 11 - sum, where 11 is written as 0 and 10 as 1
  return String(sum < 2 ? sum : 11 - sum);
}

const impl: Validator = {
  name: 'Spanish Bank Account Number',
  localName: 'Código Cuenta Cliente',
  abbreviation: 'CCC',
  examples: ['12341234161234567890'],
  formats: ['nnnn nnnn nn nnnnn nnnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 4, 8, 10, 15).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 20) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [bank, check, account] = strings.splitAt(value, 8, 10);

    if (checkDigit(`00${bank}`) + checkDigit(account) !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
