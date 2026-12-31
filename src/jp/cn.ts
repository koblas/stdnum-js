/**
 * CN (法人番号, hōjin bangō, Japanese Corporate Number).
 *
 * The Japanese National Tax Agency assigns the Corporate Number to identify
 * government organs, public entities, registered corporations and other
 * organizations. The number has 13 digits. The first digit is a check digit
 * and is never zero.
 *
 * History:
 *
 * - 2020-12-29, 0.2.0 (216f901): Added.
 *
 * More information:
 * https://en.wikipedia.org/wiki/Corporate_Number
 * https://www.nta.go.jp/taxes/tetsuzuki/mynumberinfo/houjinbangou/
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Japanese Corporate Number',
  localName: '法人番号 (hōjin bangō)',
  abbreviation: 'CN',
  examples: ['5835678256246'],
  formats: ['n-nnnn-nnnn-nnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 1, 5, 9).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 13) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    const [check, rest] = strings.splitAt(value, 1);

    const sum = weightedSum(rest, {
      modulus: 9,
      reverse: true,
      weights: [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2],
    });

    if (String(9 - sum) !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
