/**
 * Georgian Passport Number (საქართველოს პასპორტი).
 *
 * The number has two digits, two letters and five digits (e.g. 12AB34567). The
 * older form is a numeric serial of 8 digits with an optional ninth character.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://sanctionslist.ofac.treas.gov/Home/SdnList (OFAC SDN list: format cross-check)
 *   https://en.wikipedia.org/wiki/Georgian_passport
 *   https://www.ecoi.net/en/document/1207477.html
 *   https://www.consilium.europa.eu/prado/en/prado-documents/geo/a/docs-per-category.html
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^(?:\d{8}[A-Z0-9]?|\d{2}[A-Z]{2}\d{5})$/;

const impl: Validator = {
  name: 'Georgian Passport Number',
  localName: 'საქართველოს პასპორტი',
  abbreviation: 'PASSPORT',
  examples: ['12345678', '123456789', '12AB34567'],
  formats: ['nnnnnnnn', 'nnccnnnnc'],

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

    if (value.length < 8 || value.length > 9) {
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
