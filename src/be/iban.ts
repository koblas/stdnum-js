/**
 * IBAN (Belgian International Bank Account Number).
 *
 * The number has BE, two check digits, the bank (3 digits), the account (7
 * digits) and two national check digits. The national check digits are the 10
 * digits before them modulo 97, or 97 when that is 0.
 *
 * Whether the bank exists isn't checked, unlike in python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Banks may get codes with letters from 2029. Those are not supported yet.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://www.swift.com/standards/data-standards/iban
 *     (IBAN registry)
 *   https://www.nbb.be/en/payment-systems/payment-standards/bank-identification-codes
 *     (bank codes)
 *
 * BANK
 */

import * as exceptions from '../exceptions';
import { checkIban, cleanIban, formatIban } from '../util/iban';
import { Validator, ValidateReturn } from '../types';

const impl: Validator = {
  name: 'Belgian International Bank Account Number',
  localName: 'Internationaal bankrekeningnummer',
  abbreviation: 'IBAN',
  examples: ['BE68539007547034'],
  formats: ['BEnn nnnn nnnn nnnn'],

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
    const error = cleanError ?? checkIban(value, 'BE', 16);

    if (error) {
      return { isValid: false, error };
    }

    const national = Number(value.slice(4, 14)) % 97 || 97;

    if (String(national).padStart(2, '0') !== value.slice(14)) {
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
