/**
 * Ukrainian Passport Number (Український паспорт).
 *
 * The modern Ukrainian international (biometric) passport number has 8
 * characters: a series of two Latin letters followed by a six-digit number,
 * e.g. FC123456. Microsoft Purview defines the Ukraine international passport
 * number as eight characters: 'two letters or digits' followed by 'six digits'.
 * So the first two positions may be digits in some records, and a number with 8
 * digits is also accepted.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://learn.microsoft.com/en-us/purview/sit-defn-ukraine-passport-international
 *   https://en.wikipedia.org/wiki/Ukrainian_passport
 *   https://mvs.gov.ua/en/news/nomer-ta-seriia-pasportu-de-sukati
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^[A-Z]{2}\d{6}$|^\d{8}$/;

const impl: Validator = {
  name: 'Ukrainian Passport Number',
  localName: 'Український паспорт',
  abbreviation: 'Passport',
  examples: ['FC123456'],
  formats: ['aannnnnn', 'nnnnnnnn'],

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

    if (value.length !== 8) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const match = value.match(idRegexp);
    if (!match) {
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
