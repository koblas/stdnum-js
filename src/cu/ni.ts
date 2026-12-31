/**
 * NI (Número de identidad, Cuban identity card numbers).
 *
 * History:
 *
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2021-01-01, 0.2.4 (fad42f2): Added.
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { isValidDate, strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'Cuban Identity Card Number',
  localName: 'Número de Identidad',
  abbreviation: 'NI',
  examples: ['91021027775'],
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

    const [yy, mm, dd, cen] = strings.splitAt(value, 2, 4, 6, 7);
    let year;
    if ('012345'.includes(cen)) {
      year = `19${yy}`;
    } else if ('678'.includes(cen)) {
      year = `20${yy}`;
    } else if (cen === '9') {
      year = `18${yy}`;
    } else {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    if (!isValidDate(year, mm, dd, true)) {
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
