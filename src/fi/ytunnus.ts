/**
 * Y-tunnus (Finnish business identifier).
 *
 * The registration offices give the number to each new business or
 * organization, usually about two working days after it files its start-up
 * notice. It is also the tax number of the business. Anyone can look up a
 * number in the public Business Information System.
 *
 * The number has 7 digits, a dash and a check digit. The check digit is based
 * on a weighted sum.
 *
 * History:
 *
 * - 2021-01-06, 0.2.6 (48eeb2b): Added.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/finland-tin.pdf
 *
 * ENTITY
 */

import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { validate as alvValidate } from './alv';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Finnish Business Identifier',
  localName: 'Yritys- ja yhteisötunnus',
  abbreviation: 'Y-tunnus',
  examples: ['20774740'],
  formats: ['nnnnnnn-n'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, -1).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }

    return alvValidate(value);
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
