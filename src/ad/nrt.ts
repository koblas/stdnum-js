/**
 * NRT (Número de Registre Tributari, Andorra tax number).
 *
 * The Número de Registre Tributari (NRT) identifies legal and natural entities
 * for tax purposes.
 *
 * The number has one letter that shows the type of entity, then 6 digits,
 * followed by a check letter. Numbers starting with F must be below 700000 and
 * numbers starting with A or L must be between 700000 and 799999.
 *
 * F is for people who live in Andorra. E is for people and companies that don't.
 * Below 800000, a number with E belongs to a company. From 800000 up it can belong
 * to either. The other letters are for companies and other organizations.
 *
 * History:
 *
 * - 2026-12-31 (#381): Tell people and companies apart in E numbers.
 * - 2026-11-10, 1.16.0 (#216): Require A and L numbers to be in 700000-799999.
 * - 2022-07-01, 1.4.0 (90879da): Require a letter as the first and as the last
 *   character again.
 * - 2022-06-29, 1.4.0 (ee03c72): Accept a digit as the first and as the last
 *   character.
 * - 2020-08-27, 0.0.2 or earlier (670d625): Added.
 *
 * More information:
 * https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Andorra-TIN.pdf
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { ValidateReturn, Validator } from '../types';
import { strings } from '../util';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

const impl: Validator = {
  name: 'Andorra Tax Register Number',
  localName: 'Número de Registre Tributari',
  abbreviation: 'NRT',
  examples: ['U132950X'],
  formats: ['a-nnnnnn-a'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value.toLocaleUpperCase();
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 1, 7).join('-');
  },

  /**
   * Check if the number is a valid Andorra NRT number.
   * This checks the length, formatting and other contraints. It does not check
   * for control letter.
   */
  validate(value: string): ValidateReturn {
    const [v, error] = clean(value);

    if (error) {
      return { isValid: false, error };
    }
    if (v.length !== 8) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const mid = v.slice(1, v.length - 1);

    if (!strings.isalpha(v[0]) || !strings.isalpha(v[v.length - 1])) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!strings.isdigits(mid)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!'ACDEFGLOPU'.includes(v[0])) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (v[0] === 'F' && mid > '699999') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    // A and L numbers must be in the range 700000 to 799999
    if ('AL'.includes(v[0]) && !(mid > '699999' && mid < '800000')) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    return {
      isValid: true,
      compact: v,
      isIndividual: v[0] === 'F' || (v[0] === 'E' && mid > '799999'),
      isCompany: v[0] !== 'F',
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
