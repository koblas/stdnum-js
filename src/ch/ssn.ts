/**
 * Swiss social security number ("Sozialversicherungsnummer").
 *
 * It is also known as "Neue AHV Nummer". The Swiss Sozialversicherungsnummer
 * identifies individuals for taxation and pensions. The number is checked as an
 * EAN-13, but it is written with dots instead of dashes.
 *
 * History:
 *
 * - 2021-01-01, 0.2.4 (d9ed1d3): Added.
 *
 * Source
 *   https://en.wikipedia.org/wiki/National_identification_number#Switzerland
 *   https://de.wikipedia.org/wiki/Sozialversicherungsnummer#Versichertennummer
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { ean } from '../gen';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

const impl: Validator = {
  name: 'Swiss Social Security Number',
  localName: 'Sozialversicherungsnummer',
  abbreviation: 'SSN',
  examples: ['7569217076985'],
  formats: ['nnn.nnnn.nnnn.nn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3, 7, 11).join('.');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 13) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!value.startsWith('756')) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    if (!ean.validate(value).isValid) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
