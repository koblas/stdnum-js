/**
 * TIN (Taxpayer Identification Number).
 *
 * The number has 9 digits. A branch code of 3 to 5 digits may follow.
 *
 * History:
 *
 * - 2026-12-26, 1.17.6 (#286): Accept four- and five-digit branch codes.
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://bir-cdn.bir.gov.ph/BIR/pdf/RMC%20No.%2036-2026%20Digest.pdf (3 and 5 digit branch codes)
 *   https://efps.bir.gov.ph/efps-war/EFPSWeb_war/help/help1601c_v2.html (4 digit branch codes)
 *   https://orus.ph/tin-format/
 *   https://lookuptax.com/docs/tax-identification-number/philippines-tax-id-guide
 *   https://taxdo.com/resources/global-tax-id-validation-guide/philippines
 *   https://github.com/arthurdejong/python-stdnum/issues/116
 *   https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/10/49676
 *
 * PERSON / ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^\d{9}(\d{3,5})?$/;

const impl: Validator = {
  name: 'Taxpayer Identification Number',
  localName: 'Taxpayer Identification Number',
  abbreviation: 'TIN',
  examples: ['123456789', '123456789000', '1234567890000', '12345678900000'],
  formats: ['nnnnnnnnn', 'nnnnnnnnnnnn', 'nnnnnnnnnnnnn', 'nnnnnnnnnnnnnn'],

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

    if (value.length < 9 || value.length > 14) {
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
