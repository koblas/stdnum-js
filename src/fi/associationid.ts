/**
 * Finnish association registration number (yhdistysrekisterin rekisterinumero).
 *
 * The number identified an association in the Finnish Register of Associations.
 * It has 1 to 6 digits, written with a dot before the last three, such as
 * 1.123. The register stopped using these numbers on 18 September 2019, when
 * every association got a Business ID (see fi/ytunnus), so they are only found
 * in older records. No check digit is known.
 *
 * Numbers below 100 aren't checked against a list. This differs from
 * python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://www.prh.fi/en/companiesandorganisations/yhdistysrekisteri/business_id.html
 *     (end of use)
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/fi/associationid.py
 *     (length)
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -._+');
}

const impl: Validator = {
  name: 'Finnish Association Registration Number',
  localName: 'Yhdistysrekisterin rekisterinumero',
  abbreviation: 'Rekisterinumero',
  examples: ['123123', '1123', '123'],
  formats: ['nnn.nnn', 'nn.nnn', 'n.nnn', 'nnn', 'nn', 'n'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return value.replace(/^(\d{1,3})(\d{3})$/, '$1.$2');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length < 1 || value.length > 6) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (/^0+$/.test(value)) {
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
