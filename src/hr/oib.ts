/**
 * OIB (Osobni identifikacijski broj, Croatian identification number).
 *
 * The personal identification number identifies persons and legal entities in
 * Croatia. It has 11 digits (sometimes prefixed by HR) and contains no personal
 * information. Its check digit uses the ISO 7064 Mod 11, 10 algorithm.
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2021-01-08, 0.2.6 (aebc93e): Added.
 *
 * Source
 *   https://narodne-novine.nn.hr/clanci/sluzbeni/2009_01_1_6.html
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { iso7064mod10x11validate } from '../util/iso7064';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -', 'HR');
}

const impl: Validator = {
  name: 'Croatian Personal Identification Number',
  localName: 'Osobni Identifikacijski Broj',
  abbreviation: 'OIB',
  examples: ['33392005961'],
  formats: ['nnnnnnnnnnn'],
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
    if (value.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (!iso7064mod10x11validate(value)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
      isCompany: true,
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
