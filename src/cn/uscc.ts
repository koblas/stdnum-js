/**
 * USCC (Unified Social Credit Code, 统一社会信用代码, China tax number).
 *
 * This number has 18 digits or uppercase English letters (excluding the letters
 * I, O, Z, S, V). It has several parts:
 *
 *   Character 1 represents the registering authority: a digit, or the letter
 *   A (military), N (agriculture) or Y (other),
 *   Digit 2 represents the registered entity type,
 *   Digits 3 through 8 represent the registering region code,
 *   Digits 9 through 17 represent the organization code,
 *   Digit 18 is a check digit (either a number or letter).
 *
 * The registering authority digit is most often a 9, which stands for the State
 * Administration for Industry and Commerce (SAIC).
 *
 * Codes that start with N belong to collective economic organizations in the
 * countryside, such as those of a village.
 *
 * The registered entity type shows the type of business (or entity). The most
 * common entity types in China are:
 *
 *   Wholly Foreign-Owned Enterprises (WFOE): 外商独资企业
 *   Joint Ventures (JV): 合资
 *   Representative Office: 代表处
 *   State-Owned Enterprise (SOE): 国有企业
 *   Private Enterprise: 民营企业
 *   Individually-Owned: 个体户
 *
 * The registering region code, sometimes called the "administrative division
 * code", is a string of six numbers that shows where the company is registered.
 * It roughly follows the organization of the official Chinese regions.
 *
 * The organization code comes directly from the China Organization Code
 * certificate, an alternative document to the China Business License. It can
 * contain letters or digits.
 *
 * History:
 *
 * - 2026-12-31 (#373): Accept codes starting with A, N or Y.
 * - 2026-11-08, 1.13.1 (#194): Accept check digit 0.
 * - 2020-12-29, 0.1.6 (71d2906): Added.
 *
 * SOURCES
 *    http://www.sm.gov.cn/wz/hdjlzsk/tjj/tjzs/202309/t20230913_1942920.htm (codes for the authority)
 *    https://zh.wikipedia.org/wiki/统一社会信用代码
 *    https://zh.wikipedia.org/wiki/校验码
 *    https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/China-TIN.pdf
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const alphabet = '0123456789ABCDEFGHJKLMNPQRTUWXY';

const impl: Validator = {
  name: 'Chinese Unified Social Credit Code',
  localName: '统一社会信用代码',
  abbreviation: 'USCC',
  examples: [
    '91110000600037341L',
    '91340600MA2PBP2120',
    '911522010783762860',
    'N21100001234567898',
  ],
  formats: ['cnnnnnnncccccccccc'],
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
    if (value.length !== 18) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    const [front, back, check] = strings.splitAt(value, 8, 17);
    if (!/^[0-9ANY]\d{7}$/.test(front)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (back.split('').some(v => !alphabet.includes(v))) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const digit = weightedSum(value.slice(0, 17), {
      weights: [1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28],
      modulus: 31,
      alphabet,
    });

    if (alphabet[(31 - digit) % 31] !== check) {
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
