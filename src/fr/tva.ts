/**
 * n° TVA (taxe sur la valeur ajoutée, French VAT number).
 *
 * The n° TVA (Numéro d'identification à la taxe sur la valeur ajoutée) is the
 * SIREN (Système d’Identification du Répertoire des Entreprises) with two
 * characters in front. In old style numbers both are digits. In new style
 * numbers at least one is a letter.
 *
 * The number can be written with the country code FR in front. It then has 13
 * characters. The two characters of the number itself can be FR too, so FR at
 * the start of an 11 character number is part of the number.
 *
 * Differences from python-stdnum (see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md):
 *  - The Luhn check on the SIREN is left out for old style numbers.
 *  - An 11 character number that starts with FR is accepted.
 *
 * Check digit:
 *
 * The first two characters are the check characters. Read characters 3 to 11
 * as one number.
 *
 * When both check characters are digits: divide the number by 97 and take the
 * remainder. Multiply the remainder by 3 and add 12. Divide the result by 97
 * and take the remainder again. This remainder, written with two digits, is
 * the check digits.
 *
 * When at least one check character is a letter: each character has a value. A
 * digit counts as its own value. The letters count from A = 10 in the order of
 * the alphabet, but I and O are not used. So H is 17, J is 18, N is 22, P is 23
 * and Z is 33. Call the value of the first character "first" and the value of
 * the second "second". Then work out one check value:
 *
 * - When the first character is a digit: first times 24, plus second, minus
 *   10.
 * - When the first character is a letter: first times 34, plus second, minus
 *   100.
 *
 * Divide the check value by 11. Keep both the whole part of the answer and the
 * remainder. Add the 9 digit number, 1 and the whole part. Divide that sum by
 * 11 and take the remainder. The number is valid when the two remainders are
 * equal.
 *
 * A number with a letter has a second check: the SIREN, characters 3 to 11,
 * must pass the Luhn check. It is left out when characters 3 to 5 are 000,
 * because those numbers are from Monaco (mc/tva) and hold no SIREN. It is also
 * left out when both check characters are digits, because a few real numbers of
 * that kind don't pass it.
 *
 * History:
 *
 * - 2027-01-01: Accept a number whose first two characters are FR without the
 *   country code in front.
 * - 2026-12-31 (#404): Accept VAT numbers whose SIREN fails the Luhn check.
 * - 2024-06-04, 1.10.6 (ef5e5c1): Accept numbers whose check digits start with
 *   0.
 * - 2023-07-04, 1.6.7 (95f8f4d): Rework the check digit calculation.
 * - 2021-01-06, 0.2.6 (a13347b): Added.
 *
 * Source:
 *   https://wiki.scn.sap.com/wiki/display/CRM/France
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import * as siren from './siren';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -.');

  if (err !== null) {
    return [value, err];
  }
  // FR is the country code only in front of a whole number. In an 11 character
  // value it is the two check characters of the number itself
  if (value.length === 13 && value.startsWith('FR')) {
    return [value.slice(2), null];
  }

  return [value, null];
}

// the valid characters for the first two digits (O and I are missing)
const alphabet = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';

const impl: Validator = {
  name: 'French VAT Number',
  localName: "Numéro d'Identification à la Taxe sur la Valeur Ajoutée",
  abbreviation: 'n°TVA',
  examples: ['40303265045', 'K7399859412', '4Z123456782'],
  formats: ['cc nnn nnn nnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 2, 5, 8).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    const [check, back] = strings.splitAt(value, 2);
    if (!alphabet.includes(check[0]) || !alphabet.includes(check[1])) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!strings.isdigits(back)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    // Numbers from Monaco are valid TVA but not SIREN. With two check digits,
    // a real number can fail the Luhn check of the SIREN
    if (!strings.isdigits(check) && value.substring(2, 5) !== '000') {
      const r = siren.validate(value.slice(2));
      if (!r.isValid) {
        return r;
      }
    }

    if (strings.isdigits(check)) {
      const sum = (12 + 3 * (parseInt(back, 10) % 97)) % 97;

      if (sum !== parseInt(check, 10)) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
    } else {
      // const FACTORS = {
      //   1: [24, 10],
      //   0: [34, 100],
      // };
      // const factors = FACTORS[strings.isdigits(check[0]) ? 1 : 0];

      // const cvalue =
      //   alphabet.indexOf(check[0]) * factors[0] +
      //   alphabet.indexOf(check[1]) -
      //   factors[1];

      const c0 = alphabet.indexOf(check[0]);
      const c1 = alphabet.indexOf(check[1]);

      let cvalue;
      if (c0 < 10) {
        cvalue = c0 * 24 + c1 - 10;
      } else {
        cvalue = c0 * 34 + c1 - 100;
      }

      const sum = (parseInt(back, 10) + 1 + Math.floor(cvalue / 11)) % 11;
      const digit = cvalue % 11;
      if (sum !== digit) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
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
