/**
 * Excise Number (EU excise duty identification number).
 *
 * The number is given to businesses that may handle goods under excise duty,
 * such as alcohol, tobacco and energy products. It has 13 characters: a
 * two-letter country code and 11 letters or digits whose meaning each country
 * decides. Greece uses EL, and Northern Ireland uses XI.
 *
 * Only the format is checked. Short numbers aren't padded with zeros, and the
 * French layout isn't checked. This differs from python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#309): Added.
 *
 * Source
 *   https://ec.europa.eu/taxation_customs/dds2/seed/
 *   https://www.revenue.ie/en/online-services/support/documents/emcs/technical-information/emcs-trader-guide.pdf
 *   https://www.zoll.de/EN/Businesses/Movement-of-goods/Import/Procedures/Duty-suspension-procedure-for-excise-goods/faq_excise-duty-identification-number.html
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const exciseRe = /^[A-Z]{2}[0-9A-Z]{11}$/;

const COUNTRIES = new Set(
  (
    'AT BE BG CY CZ DE DK EE EL ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT ' +
    'RO SE SI SK XI'
  ).split(' '),
);

const impl: Validator = {
  name: 'EU Excise Number',
  localName: 'Excise Number',
  abbreviation: 'Excise',
  examples: ['LU00000987ABC', 'FR012907E0820'],
  formats: ['aaccccccccccc'],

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
    if (!exciseRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!COUNTRIES.has(value.slice(0, 2))) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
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
