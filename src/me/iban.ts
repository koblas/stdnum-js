/**
 * IBAN (Montenegrin International Bank Account Number).
 *
 * The number has ME, two check digits, the bank (3 digits), the account (13)
 * and two national check digits. Both pairs use ISO 7064 Mod 97, 10, so the
 * first pair is always 25.
 *
 * National check digits 00, 01 and 99 are rejected, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://cbcg.me/slike_i_fajlovi/fajlovi/fajlovi_brzi_linkovi/propisi/pl_promet/odluka_o_strukturi_otvaranja_transakcionih_racuna_80-20.pdf
 *     (central bank decision on the structure of transaction accounts)
 *
 * BANK
 */

import * as exceptions from '../exceptions';
import {
  checkIban,
  cleanIban,
  formatIban,
  mod97CheckDigits,
} from '../util/iban';
import { Validator, ValidateReturn } from '../types';

const impl: Validator = {
  name: 'Montenegrin International Bank Account Number',
  localName: 'Međunarodni broj bankovnog računa',
  abbreviation: 'IBAN',
  examples: ['ME25505000012345678951'],
  formats: ['MEnn nnnn nnnn nnnn nnnn nn'],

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
    const error = cleanError ?? checkIban(value, 'ME', 22);

    if (error) {
      return { isValid: false, error };
    }

    if (mod97CheckDigits(value.slice(4, 20)) !== value.slice(20)) {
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
