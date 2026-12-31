/**
 * NIF (Número de Identificação Fiscal, Angola Tax Identification Number).
 *
 * The Angolan NIF is a 10-digit or 14-character number used for tax purposes. The
 * 14 characters are the number of a person's identity card.
 *
 * The 10-digit number of a company starts with 5. Some people, such as foreigners,
 * also have a 10-digit number. How theirs starts is not published. So for a
 * number that starts with another digit, the holder is not known.
 *
 * History:
 *
 * - 2026-12-31 (#384): Only say company for numbers starting with 5.
 * - 2026-05-24, 1.11.14 (#154): Added.
 *
 * Source:
 * http://www.ucm.minfin.gov.ao/cs/groups/public/documents/document/zmlu/nzg5/~edisp/minfin789833.pdf (company numbers start with 5)
 * https://lex.ao/docs/presidente-da-republica/2021/decreto-presidencial-n-o-245-21-de-04-de-outubro/ (who gets which number)
 * https://validarnif.pt/pt/validar-nif-angola/
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input.toUpperCase(), ' -.');
}

const impl: Validator = {
  name: 'Angola Tax Identification Number',
  localName: 'Número de Identificação Fiscal',
  abbreviation: 'NIF',
  examples: ['5000000001', '003534962LA033'],
  formats: ['nnnnnnnnnn', 'nnnnnnnnnaannn'],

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
    if (value.length === 10 && strings.isdigits(value)) {
      return {
        isValid: true,
        compact: value,
        isIndividual: false,
        isCompany: value[0] === '5',
      };
    }

    if (value.length === 14 && /^\d{9}[A-Z]{2}\d{3}$/.test(value)) {
      return {
        isValid: true,
        compact: value,
        isIndividual: true,
        isCompany: false,
      };
    }

    if (value.length !== 10 && value.length !== 14) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    return { isValid: false, error: new exceptions.InvalidFormat() };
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
