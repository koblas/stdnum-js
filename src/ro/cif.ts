/**
 * CIF (Cod de înregistrare în scopuri de TVA, Romanian VAT number).
 *
 * The Romanian CIF is used for VAT purposes and has 2 to 10 digits. A 13 digit
 * CNP (personal code) is also accepted, although not all sources agree that it
 * can be used.
 *
 * People who don't live in Romania and have no CNP can get a NIF from the tax
 * office. It has 13 digits and starts with 9000. The OECD sheet gives no check
 * digit for it, so only the format is checked.
 *
 * History:
 *
 * - 2027-01-02: Format 13 digit numbers without spaces.
 * - 2026-12-31 (#376): Accept tax numbers starting with 9000.
 * - 2021-11-19, 1.2.1 or earlier (7840339): Added.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/romania-tin.pdf (NIF)
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { validate as cnpValidate } from './cnp';
import { validate as cuiValidate, format as cuiFormat } from './cui';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -', 'RO');
}

const impl: Validator = {
  name: 'Romanian VAT Number',
  localName: 'Codul de Identificare Fiscală',
  abbreviation: 'CIF',
  examples: ['18547290', '1630615123457', '9000123456789'],
  formats: [
    'nnn nnn nn',
    'nnnnnnnnnnnnn',
    'nnn nnn n',
    'nnn nnn nnn',
    'nnn nnn',
    'nnn nnn nnnn',
    'nnn nn',
    'nn',
    'nnn',
    'nnn n',
  ],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    // A 13 digit number is a personal code or a NIF, not a company number, and
    // those are written without spaces
    if (value.length === 13) {
      return value;
    }

    return cuiFormat(value);
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (/^9000\d{9}$/.test(value)) {
      return {
        isValid: true,
        compact: value,
        isIndividual: true,
        isCompany: false,
      };
    }

    if (value.length === 13) {
      // apparently a CNP can also be used (however, not all sources agree)
      return cnpValidate(value);
    }
    if (value.length >= 2 && value.length <= 10) {
      return cuiValidate(value);
    }

    return { isValid: false, error: new exceptions.InvalidLength() };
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
