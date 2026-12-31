/**
 * Chinese Passport Number (中国护照).
 *
 * The number has 9 characters. An ordinary passport has 'G' followed by 8
 * digits. An ordinary electronic passport has 'E' followed by 8 digits or,
 * since April 2017, 'E' followed by a letter (not I or O) and 7 digits (e.g.
 * EA1234567). Official, diplomatic and service passports have 'P', 'D' or 'S'
 * followed by 8 digits. Their electronic versions have 'PE', 'DE' or 'SE'
 * followed by 7 digits (e.g. PE1234567).
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://www.thepaper.cn/newsDetail_forward_4186634
 *   https://sanctionslist.ofac.treas.gov/Home/SdnList (OFAC SDN list: format cross-check)
 *   https://en.wikipedia.org/wiki/Chinese_passport
 *   https://www.fragomen.com/insights/understanding-the-chinese-e-passport.html
 *   https://capetown.china-consulate.gov.cn/eng/lsqz/consularlawsandregulations/lawsandregulationsaboutpassport/200611/t20061102_6620811.htm
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^(?:[GDSP]\d{8}|[DSP]E\d{7}|E[A-HJ-NP-Z0-9]\d{7})$/;

const impl: Validator = {
  name: 'Chinese Passport Number',
  localName: '中国护照',
  abbreviation: 'Passport',
  examples: ['EA1234567', 'G12345678'],
  formats: ['acnnnnnnn'],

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
