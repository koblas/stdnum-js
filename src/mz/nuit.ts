/**
 * NUIT (Número Único de Identificação Tributária, Mozambican tax identifier).
 *
 * The Número Único de Identificação Tributária is the Mozambican tax
 * identification number. It is assigned to individuals and legal entities for
 * tax purposes. It has 9 digits: 8 base digits and 1 check digit.
 *
 * Check digit:
 *
 * The check digit is the last digit. It is calculated from the first 8 digits.
 * Multiply each of those digits by its weight, from left to right. The weights
 * are 8, 9, 4, 5, 6, 7, 8, 9. Add the products. Divide the sum by 11 and take
 * the remainder. A remainder from 0 to 9 is the check digit. A remainder of 10
 * gives the check digit 1.
 *
 * History:
 *
 * - 2026-05-24, 1.11.14 (#154): Added.
 *
 * Source:
 *     https://www.at.gov.mz/ (Autoridade Tributária de Moçambique)
 *
 * PERSON / COMPANY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

function computeCheckDigit(input: string): string {
  // input must be 8 digits
  const weights = [8, 9, 4, 5, 6, 7, 8, 9];
  const sum = input
    .split('')
    .map((v, i) => parseInt(v, 10) * weights[i])
    .reduce((acc, v) => acc + v, 0);

  const remainder = sum % 11;
  return '01234567891'[remainder];
}

const impl: Validator = {
  name: 'Mozambican Tax Identification Number',
  localName: 'Número Único de Identificação Tributária',
  abbreviation: 'NUIT',
  examples: ['107705694'],
  formats: ['nnn nnn nnn'],

  compact(input: string): string {
    const [value, err] = clean(input);
    if (err) {
      throw err;
    }
    return value;
  },

  format(input: string): string {
    const [value] = clean(input);
    return strings.splitAt(value, 3, 6).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);
    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [base, dv] = strings.splitAt(value, 8);
    const expectedDv = computeCheckDigit(base);

    if (dv !== expectedDv) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true, // NUIT can belong to individuals or companies
      isCompany: true, // so both flags are true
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
