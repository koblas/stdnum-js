/**
 * RFC (Registro Federal de Contribuyentes, Mexican tax number).
 *
 * This number is used to identify individuals and companies for tax purposes.
 *
 * The company number has 12 characters. The first 3 letters or digits come
 * from the name of the company. The next 6 hold the date of incorporation.
 * The last 3 are check digits.
 *
 * Personal numbers have 13 characters. The first 4 characters come from the
 * person's name. The person's birth date and 3 check digits follow.
 *
 * The first two check digits are calculated from the person's or company's
 * full name. The last check digit is calculated over all the preceding digits
 * in the number. However, it seems a lot of numbers (estimated at around 1.5%
 * of all numbers)
 * are in use with invalid check digits, so the check
 * digits are not checked.
 *
 * A personal number is also accepted without its 3 check digits, as 10
 * characters.
 *
 * History:
 *
 * - 2026-11-08, 1.14.0 (#163): Do not enforce check digit, matching
 *   python-stdnum default behavior.
 * - 2026-03-22, 1.11.11 (#143): Update RFC validation to include legacy
 *   alphabet.
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2020-08-27, 0.0.2 or earlier (670d625): Added.
 *
 * More information:
 *
 * https://www.infomex.org.mx/jspsi/documentos/2005/seguimiento/06101/0610100162005_065.doc
 * https://es.wikipedia.org/wiki/Registro_Federal_de_Contribuyentes_(M%C3%A9xico)
 *
 * An online validation service is available at:
 *
 * https://portalsat.plataforma.sat.gob.mx/ConsultaRFC/
 *
 * VAT  PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { isValidDateCompactYYMMDD, strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, '-_ ');
}

const nameBlacklist = new Set([
  'BUEI',
  'BUEY',
  'CACA',
  'CACO',
  'CAGA',
  'CAGO',
  'CAKA',
  'CAKO',
  'COGE',
  'COJA',
  'COJE',
  'COJI',
  'COJO',
  'CULO',
  'FETO',
  'GUEY',
  'JOTO',
  'KACA',
  'KACO',
  'KAGA',
  'KAGO',
  'KAKA',
  'KOGE',
  'KOJO',
  'KULO',
  'MAME',
  'MAMO',
  'MEAR',
  'MEAS',
  'MEON',
  'MION',
  'MOCO',
  'MULA',
  'PEDA',
  'PEDO',
  'PENE',
  'PUTA',
  'PUTO',
  'QULO',
  'RATA',
  'RUIN',
]);

const impl: Validator = {
  name: 'Mexican Tax Number',
  localName: 'Registro Federal de Contribuyentes',
  abbreviation: 'RFC',
  examples: ['GODE561231GR8', 'MAB9307148T4', 'MHTR93041179A'],
  formats: ['aaaa nnnnnn ccc', 'aaa nnnnnn ccc', 'aaaa nnnnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value.toLocaleUpperCase();
  },

  format(input: string): string {
    const [value] = clean(input);

    if (value.length === 12) {
      return strings.splitAt(value, 3, 9).join(' ');
    }
    if (value.length === 13) {
      return strings.splitAt(value, 4, 10).join(' ');
    }
    return strings.splitAt(value, 4).join(' ');
  },

  /**
   * Check if the number is a valid RFC number.
   * This checks the length, formatting and other contraints. It does not check
   * for control letter.
   */
  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length === 10 || value.length === 13) {
      if (!/^[A-Z&Ñ]{4}[0-9]{6}([0-9A-Z]{3})?$/.test(value)) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
      if (nameBlacklist.has(value.slice(0, 4))) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
      if (!isValidDateCompactYYMMDD(value.slice(4, 10), true)) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
    } else if (value.length === 12) {
      if (!/^[A-Z&Ñ]{3}[0-9]{6}[0-9A-Z]{3}$/.test(value)) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
      if (!isValidDateCompactYYMMDD(value.slice(3, 9))) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
    } else {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: value.length !== 12,
      isCompany: value.length === 12,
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
