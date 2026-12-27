/**
 * ESR, ISR or QR reference (reference number on Swiss payment slips).
 *
 * The reference tells the creditor which invoice was paid. It was used on the
 * orange payment slip (ESR, ISR), which was withdrawn on 30 September 2022,
 * and is now the QR reference of the QR-bill. It has 26 digits and a modulo 10
 * recursive check digit. Leading zeros may be left out: compact() removes them
 * and format() puts them back. It can't consist of zeros only.
 *
 * Source
 *   https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-en.pdf
 *     (section 2.12.1 and annex B)
 *
 * BANK
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const CARRY = [0, 9, 4, 6, 8, 2, 7, 1, 3, 5];

function checkDigit(digits: string): string {
  const carry = [...digits].reduce((c, d) => CARRY[(c + Number(d)) % 10], 0);

  return String((10 - carry) % 10);
}

const impl: Validator = {
  name: 'Swiss Payment Slip Reference Number',
  localName: 'Einzahlungsschein mit Referenznummer / QR-Referenz',
  abbreviation: 'ESR',
  examples: ['210000000003139471430009017'],
  formats: ['nn nnnnn nnnnn nnnnn nnnnn nnnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value.replace(/^0+/, '');
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings
      .splitAt(value.replace(/^0+/, '').padStart(27, '0'), 2, 7, 12, 17, 22)
      .join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);
    const compacted = value.replace(/^0+/, '');

    if (error) {
      return { isValid: false, error };
    }
    if (compacted.length > 27) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    // Also rejects a reference of only zeros, which is empty by now
    if (!strings.isdigits(compacted)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check] = [compacted.slice(0, -1), compacted.slice(-1)];

    if (checkDigit(front) !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: compacted,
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
