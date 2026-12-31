/**
 * CURP (Clave Única de Registro de Población, Mexican personal ID).
 *
 * The Clave Única de Registro de Población (Population Registry Code) is a
 * unique identifier for both citizens and residents of Mexico. It has 18
 * alphanumeric characters. They hold certain letters from the person's name,
 * their gender, their birth date and a check digit.
 *
 * Check digit:
 *
 * The last character, the 18th, is the check digit. It is found from the 17
 * characters before it.
 *
 * A digit counts as its own value. The letters A to N count as 10 to 23. The
 * letters O to Z count as 25 to 36. No letter counts as 24.
 *
 * Multiply the 1st character's value by 18, the 2nd by 17, and so on. Each
 * weight is 1 less than the one before, so the 17th value is multiplied by 2.
 * Add the results. Divide the sum by 10 and take the remainder. Subtract the
 * remainder from 10. The result is the check digit. When the remainder is 0,
 * the check digit is 0.
 *
 * History:
 *
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2023-04-14, 1.4.14 (f96ce41): Accept X as the gender letter, in use since
 *   2022.
 * - 2020-08-27, 0.0.2 or earlier (670d625): Added.
 *
 * More information:
 *   https://en.wikipedia.org/wiki/CURP
 *   https://www.gob.mx/curp/
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import {
  buildDate,
  isValidDateCompactYYMMDD,
  strings,
  validBirthdate,
} from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const nameBlacklist = new Set([
  'BACA',
  'BAKA',
  'BUEI',
  'BUEY',
  'CACA',
  'CACO',
  'CAGA',
  'CAGO',
  'CAKA',
  'CAKO',
  'COGE',
  'COGI',
  'COJA',
  'COJE',
  'COJI',
  'COJO',
  'COLA',
  'CULO',
  'FALO',
  'FETO',
  'GETA',
  'GUEI',
  'GUEY',
  'JETA',
  'JOTO',
  'KACA',
  'KACO',
  'KAGA',
  'KAGO',
  'KAKA',
  'KAKO',
  'KOGE',
  'KOGI',
  'KOJA',
  'KOJE',
  'KOJI',
  'KOJO',
  'KOLA',
  'KULO',
  'LILO',
  'LOCA',
  'LOCO',
  'LOKA',
  'LOKO',
  'MAME',
  'MAMO',
  'MEAR',
  'MEAS',
  'MEON',
  'MIAR',
  'MION',
  'MOCO',
  'MOKO',
  'MULA',
  'MULO',
  'NACA',
  'NACO',
  'PEDA',
  'PEDO',
  'PENE',
  'PIPI',
  'PITO',
  'POPO',
  'PUTA',
  'PUTO',
  'QULO',
  'RATA',
  'ROBA',
  'ROBE',
  'ROBO',
  'RUIN',
  'SENO',
  'TETA',
  'VACA',
  'VAGA',
  'VAGO',
  'VAKA',
  'VUEI',
  'VUEY',
  'WUEI',
  'WUEY',
]);

const validStates = new Set([
  'AS',
  'BC',
  'BS',
  'CC',
  'CH',
  'CL',
  'CM',
  'CS',
  'DF',
  'DG',
  'GR',
  'GT',
  'HG',
  'JC',
  'MC',
  'MN',
  'MS',
  'NE',
  'NL',
  'NT',
  'OC',
  'PL',
  'QR',
  'QT',
  'SL',
  'SP',
  'SR',
  'TC',
  'TL',
  'TS',
  'VZ',
  'YN',
  'ZS',
]);

const checkAlphabet = '0123456789ABCDEFGHIJKLMN&OPQRSTUVWXYZ';
const checkAlphabetDict: Record<string, number> = checkAlphabet
  .split('')
  .reduce((acc, c, idx) => ({ ...acc, [c]: idx }), {});

const impl: Validator = {
  name: 'Mexican Personal Identification',
  localName: 'Clave Única de Registro de Población',
  abbreviation: 'CURP',
  examples: ['BOXW310820HNERXN09', 'MASI050805MVZRLRA8'],
  formats: ['aaaannnnnnaaaaaacn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value.toLocaleUpperCase();
  },

  format(input: string): string {
    const [value] = clean(input);

    return value;
  },

  /**
   * Check if the number is a valid CURP number.
   * This checks the length, formatting and other contraints. It does not check
   * for control letter.
   */
  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 18) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!/^[A-Z]{4}[0-9]{6}[A-Z]{6}[0-9A-Z][0-9]$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!isValidDateCompactYYMMDD(value.slice(4, 10), true)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (nameBlacklist.has(value.slice(0, 4))) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!['H', 'M', 'X'].includes(value[10])) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!validStates.has(value.slice(11, 13))) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const check = value
      .slice(0, 17)
      .split('')
      .reduce(
        (acc, c, idx) => acc + (checkAlphabetDict[c] ?? 0) * (18 - idx),
        0,
      );

    const checkStr = String((10 - (check % 10)) % 10);
    if (checkStr !== value.slice(17, 18)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
      isCompany: false,
    };
  },
};

function getBirthDateImpl(value: string): Date | null {
  const [, year, mm, dd] = strings.splitAt(value, 4, 6, 8);

  const century = !Number.isNaN(parseInt(value[16], 10)) ? '19' : '20';

  return buildDate(`${century}${year}`, mm, dd);
}

///
// Convert the gender value into English values
//  CURP H = Hombre => Male (M)
//  CURP M = Mujer  => Female (F)
//  CURP X = gender neutral (X)
//
export function getGender(input: string): 'M' | 'F' | 'X' {
  const value = impl.compact(input)[10];

  if (value === 'X') {
    return 'X';
  } else if (value === 'H') {
    return 'M';
  }
  return 'F';
}

export function getBirthDate(input: string): Date | null {
  const value = impl.compact(input);

  const date = getBirthDateImpl(value);

  return validBirthdate(date) ? date : null;
}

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
