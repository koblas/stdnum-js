/**
 * AMKA (Αριθμός Μητρώου Κοινωνικής Ασφάλισης, Greek social security number).
 *
 * The Αριθμός Μητρώου Κοινωνικής Ασφάλισης (AMKA or Arithmos Mitroou Koinonikis
 * Asfalisis) is the personal identifier used for social security in Greece. The
 * number has 11 digits and includes the person's date of birth and gender.
 *
 * History:
 *
 * - 2021-01-08, 0.2.6 (855e45c): Added.
 *
 * Source
 *    https://web.archive.org/web/20251115150720/https://www.amka.gr/tieinai_en.html
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { isValidDate, strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { luhnChecksumValidate } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Greek Social Security Number',
  localName: 'Αριθμός Μητρώου Κοινωνικής Ασφάλισης',
  abbreviation: 'AMKA',
  examples: ['01013099997'],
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

    const [dd, mm, yy] = strings.splitAt(value, 2, 4, 6);

    if (!isValidDate(yy, mm, dd)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!luhnChecksumValidate(value)) {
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
