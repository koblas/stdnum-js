/**
 * TRN (Taxpayer Registration Number, Jamaican tax number).
 *
 * Tax Administration Jamaica issues the number to people, businesses and other
 * organizations. The same number is used for every tax, and it never changes.
 * A person can find it on the taxpayer registration card and on the driver's
 * license.
 *
 * The number has 9 digits. At present the first digit is 1 for a person and 0
 * for an organization. Only the length and the digits are checked, so a number
 * that starts with another digit is accepted. The holder is then not known.
 *
 * History:
 *
 * - 2026-12-31 (#389): Use the first digit to tell people and companies apart.
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/jamaica-tin.pdf
 *   https://www.jamaicatax.gov.jm/trn1/
 *   https://www.jamaicatax.gov.jm/taxpayer-registration-number-trn-faq
 *   https://taxdo.com/resources/global-tax-id-validation-guide/jamaica
 *   https://lookuptax.com/docs/tax-identification-number/jamaica-tax-id-guide
 *
 * PERSON / ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^\d{9}$/;

const impl: Validator = {
  name: 'Taxpayer Registration Number',
  localName: 'Taxpayer Registration Number',
  abbreviation: 'TRN',
  examples: ['123456789'],
  formats: ['nnnnnnnnn'],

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

    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const match = value.match(idRegexp);
    if (!match) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: value[0] === '1',
      isCompany: value[0] === '0',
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
