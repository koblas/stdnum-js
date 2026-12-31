/**
 * AT-02 (SEPA Creditor Identifier).
 *
 * The number identifies whoever collects a SEPA direct debit, a company or a
 * person. It has at most 35 characters: the country (2 letters), two check
 * digits, a business code (3, ZZZ if not used) and the national identifier. The
 * check digits use ISO 7064 Mod 97, 10 and leave out the business code.
 *
 * The rules for the national identifier differ by country and aren't checked.
 * The length and the format are, unlike in python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://www.europeanpaymentscouncil.eu/document-library/guidance-documents/creditor-identifier-overview
 *     (EPC262-08)
 *   https://www.caixabank.cat/deployedfiles/empresas/Estaticos/pdf/Transferenciasyficheros/Cuaderno19_14_Febrero2014.pdf
 *     (Spanish banking standard 19.14, section 3.2.2)
 *
 * BANK
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { mod97CheckDigits } from '../util/iban';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -/?:().,\'+"');
}

const impl: Validator = {
  name: 'SEPA Creditor Identifier',
  localName: 'SEPA Creditor Identifier',
  abbreviation: 'AT-02',
  examples: ['DE98ZZZ09999999999', 'MT50ZZZ670169305T'],
  formats: ['aanncccnnnnnnnnnnn', 'aanncccnnnnnnnnna'],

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
    if (value.length < 8 || value.length > 35) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^[A-Z]{2}\d{2}[0-9A-Z]+$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const check = mod97CheckDigits(value.slice(7) + value.slice(0, 2));

    if (check !== value.slice(2, 4)) {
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
