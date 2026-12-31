/**
 * VSK number (Virðisaukaskattsnúmer, Icelandic VAT number).
 *
 * The Icelandic VAT number has five or six digits.
 *
 * History:
 *
 * - 2021-03-21, 0.2.14 (80ae779): Added.
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -', 'IS');
}

const impl: Validator = {
  name: 'Icelandic VAT Number',
  localName: 'Virðisaukaskattsnúmer',
  abbreviation: 'VSK',
  examples: ['00621'],
  formats: ['nnnnn', 'nnnnnn'],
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
    if (value.length !== 5 && value.length !== 6) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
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
