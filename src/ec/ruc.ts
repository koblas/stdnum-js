/**
 * RUC (Registro Único de Contribuyentes, Ecuadorian tax number).
 *
 * The RUC is the tax number of people who run a business and of legal entities. It
 * has 13 digits, and the third digit gives the type of holder:
 *
 * - 0 to 5: a person. The first 10 digits are the number of the identity card
 *   (cedula).
 * - 6: a public body when the 10th digit is 0. Any other number is checked as the
 *   number of a person.
 * - 9: a private company, or a foreigner without an identity card. The number
 *   doesn't show which.
 *
 * The SRI states that RUCs issued to private companies, public entities and
 * foreign natural persons without a cedula have no specific validation
 * algorithm. The historical mod-11 check digit stopped applying to company RUCs
 * once their sequence number grew past 6 digits. It also rejects real,
 * registered numbers. So company RUCs (third digit 6 = public, 9 =
 * private/juridical) only get structural checks. Cedula-based RUCs still carry the
 * cedula's check digit.
 *
 * Check digit:
 *
 * The third digit decides how the number is checked.
 *
 * If the third digit is 9, no check digit is calculated. The same is true if the
 * third digit is 6 and the 10th digit is 0.
 *
 * For any other number, the first 10 digits are checked the same way
 * as ec/ci. The check digit is the 10th digit. Count the positions from the
 * left, starting at 1. Each digit in positions 1, 3, 5, 7 and 9 is doubled. If
 * the doubled value is more than 9, subtract 9 from it. The digits in
 * positions 2, 4, 6, 8 and 10 are used as they are. Add the 10 results. The
 * number passes when the sum can be divided by 10 with no remainder. The last
 * 3 digits take no part in the calculation.
 *
 * History:
 *
 * - 2026-12-31 (#395): Tell people, companies and public bodies apart.
 * - 2026-12-26, 1.17.6 (#282): Return all 13 digits as compact for
 *   natural-person RUCs.
 * - 2026-11-08, 1.14.0 (#168): Do not enforce mod-11 check digit on company
 *   RUCs.
 * - 2026-11-08, 1.13.1 (#196): Accept the RUC of a public body.
 * - 2023-07-04, 1.6.13 (7ef8021): Accept the RUC of a person: an ID number
 *   followed by an establishment number.
 * - 2020-11-22, 0.0.8 (8f056cf): Added.
 *
 * Sources
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/ecuador-tin.pdf
 *   https://www.sri.gob.ec/web/intersri/facturacion-electronica
 *   https://minka.gob.ec/mintel/ge/rutr/gobec_forms/-/issues/32
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import * as ci from './ci';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

const impl: Validator = {
  name: 'Ecuadorian Company Tax Number',
  localName: 'Registro Único de Contribuyentes',
  abbreviation: 'RUC',
  examples: ['1792060346001'],
  formats: ['nnnnnnnnnn-nnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 10).join('-');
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
    if (!ci.validPrefix(value)) {
      // Invalid province
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    // The 10th digit of a public RUC is always 0
    const isPublic = value[2] === '6' && value[9] === '0';

    if (parseInt(value[2], 10) <= 6 && !isPublic) {
      //  Natural RUC: CI plus establishment number
      const [front, end] = strings.splitAt(value, 10);
      if (end === '000') {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }

      const result = ci.validate(front);

      // The compact form is the whole RUC, not just the cedula
      return result.isValid ? { ...result, compact: value } : result;
    }

    if (isPublic) {
      // Public RUC: no published check digit, so only the establishment
      // number is checked.
      const [, end] = strings.splitAt(value, 9);
      if (end === '0000') {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
    } else if (value[2] === '9') {
      // Juridical RUC: no published check digit, so only the establishment
      // number is checked.
      const [, end] = strings.splitAt(value, 10);
      if (end === '000') {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
    } else {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: value[2] === '9',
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
