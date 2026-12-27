/**
 * CUPS (Código Universal del Punto de Suministro, Spanish supply point number).
 *
 * The number identifies where electricity or gas is supplied. It has ES, 16
 * digits (4 for the distributor and 12 for the supply point) and two check
 * letters. A digit and a letter may follow for a part of the installation:
 *
 *   F border point, P main meter, R redundant meter, C check meter and
 *   X, Y or Z recorder
 *
 * Source
 *   https://www.boe.es/diario_boe/txt.php?id=BOE-A-2009-19040
 *     (procedure P.O. 10.8)
 *
 * OTHER
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';

function checkLetters(digits: string): string {
  // Digit by digit, as 16 digits can be too large for a number
  const rest = [...digits].reduce((r, d) => (r * 10 + Number(d)) % 529, 0);

  return LETTERS[Math.floor(rest / 23)] + LETTERS[rest % 23];
}

const impl: Validator = {
  name: 'Spanish Supply Point Number',
  localName: 'Código Universal del Punto de Suministro',
  abbreviation: 'CUPS',
  examples: ['ES1234123456789012JY', 'ES1234123456789012JY1F'],
  formats: ['ES nnnn nnnn nnnn nnnn aa', 'ES nnnn nnnn nnnn nnnn aa na'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 2, 6, 10, 14, 18, 20).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 20 && value.length !== 22) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!value.startsWith('ES')) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!/^ES\d{16}[A-Z]{2}(\d[FPRCXYZ])?$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (checkLetters(value.slice(2, 18)) !== value.slice(18, 20)) {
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
