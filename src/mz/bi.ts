/**
 * BI (Bilhete de Identidade, Mozambican national identity document).
 *
 * The Bilhete de Identidade is the official national identity document issued
 * to Mozambican citizens aged 12 and above. The traditional paper-based BI has
 * 13 characters: 12 digits and then a letter. The newer biometric BI uses an
 * alphanumeric format, but its public validation rules (including check digits)
 * are not officially documented.
 *
 * This validator supports only the 13-character alphanumeric format.
 *
 * History:
 *
 * - 2026-05-24, 1.11.14 (#154): Added.
 *
 * Source:
 *     Serviço de Migração e Estrangeiros (SME), República de Moçambique
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input.toUpperCase(), ' -.');
}

const impl: Validator = {
  name: 'Mozambican National Identity Document',
  localName: 'Bilhete de Identidade',
  abbreviation: 'BI',
  examples: ['110504162779A'],
  formats: ['nnnnnnnnnnnna'],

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
    if (value.length !== 13) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^\d{12}[A-Z]$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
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
