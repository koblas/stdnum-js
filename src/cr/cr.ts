/**
 * CR (Cédula de Residencia, Costa Rica foreigners ID number).
 *
 * The Cédula de Residencia (CR), also known as DIMEX or Documento de
 * Identificación Migratorio para Extranjeros, identifies a foreigner in Costa
 * Rica.
 *
 * This number has 11 or 12 digits in the form 1NNN-CC...C-EE...E. NNN is the
 * code of the country the foreigner comes from, as set by Costa Rica's
 * Dirección General de Migración y Extranjería. CC...C is a sequence that tells
 * how many Cédula de Residencia have been issued in total. EE...E is a sequence
 * that tells how many Cédula de Residencia have been issued for that foreign
 * country.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#224): Accept 11-digit numbers.
 * - 2020-11-23, 0.0.9 (fd99c23): Added.
 *
 * Source
 *   https://www.hacienda.go.cr/consultapagos/ayuda_cedulas.htm
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Costa Rica Foreigners ID Number',
  localName: 'Cédula de Residencia',
  abbreviation: 'CR',
  examples: ['122200569906', '15581299481'],
  formats: ['nnnnnnnnnnnn', 'nnnnnnnnnnn'],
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
    if (value.length !== 11 && value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value[0] !== '1') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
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
