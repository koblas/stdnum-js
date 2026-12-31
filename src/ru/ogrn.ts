/**
 * ОГРН, ОГРНИП (Основной государственный регистрационный номер, Russian
 * primary state registration number). (aka OGRN, OGRNIP, PSRN)
 *
 * The number identifies an entry in the state register. Legal entities have 13
 * digits (ОГРН) and sole traders 15 digits (ОГРНИП). It holds the type of
 * entry, the last two digits of the year, the region, a serial number and a
 * check digit.
 *
 * The first digit is 1 or 5 for a legal entity and 3 for a sole trader. Other
 * digits mark later entries about the same holder (ГРН, ГРНИП), which don't
 * identify it. This differs from python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * The check digit is the last digit.
 *
 * For a number with 13 digits, read the first 12 digits as one number. Divide
 * it by 11 and take the remainder. The last digit of the remainder is the check
 * digit, so a remainder of 10 gives 0.
 *
 * For a number with 15 digits, read the first 14 digits as one number. Divide
 * it by 13 and take the remainder. The last digit of the remainder is the check
 * digit, so 10 gives 0, 11 gives 1 and 12 gives 2.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#310): Added.
 *
 * Source
 *   https://legalacts.ru/doc/prikaz-minfina-rossii-ot-30102017-n-165n-ob-utverzhdenii/
 *     (Ministry of Finance order 165n of 30.10.2017)
 *   https://ru.wikipedia.org/wiki/Основной_государственный_регистрационный_номер
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'Russian Primary State Registration Number',
  localName: 'Основной государственный регистрационный номер',
  abbreviation: 'ОГРН',
  examples: ['1027700123450', '304770012345674'],
  formats: ['nnnnnnnnnnnnn', 'nnnnnnnnnnnnnnn'],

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
    if (value.length !== 13 && value.length !== 15) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const individual = value.length === 15;

    if (individual ? !value.startsWith('3') : !/^[15]/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [front, check] = strings.splitAt(value, -1);
    const sum = (parseInt(front, 10) % (individual ? 13 : 11)) % 10;

    if (String(sum) !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: individual,
      isCompany: !individual,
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
