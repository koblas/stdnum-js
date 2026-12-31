/**
 * BAN
 *
 * The BAN of a business entity is shown on the company registration certificate or
 * business registration certificate. For non-profit organizations, the BAN is shown
 * on the BAN-issuance notification.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the English name from "Taiwanese Unified Business
 *   Number" to "Taiwanese Business Administration Number".
 * - 2023-06-30, 1.6.4 (84e2279): Added.
 *
 * Sources:
 *   https://www.mof.gov.tw/Eng/download/16968
 *
 * ENTITY
 */

import { ValidateReturn } from '../types';
import * as exceptions from '../exceptions';
import { strings } from '../util';

function clean(input: string) {
  return strings.cleanUnicode(input, ' -');
}

const impl = {
  abbreviation: 'BAN',
  name: 'Taiwanese Business Administration Number',
  localName: '統一編號',
  examples: ['00501503'],
  formats: ['nnnnnnnn'],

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
export default impl;
