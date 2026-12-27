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
