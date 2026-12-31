/**
 * AIC (Italian code for identification of drugs).
 *
 * AIC codes are used to identify drugs allowed to be sold in Italy. Codes are
 * issued by the Italian Drugs Agency (AIFA, Agenzia Italiana del Farmaco), the
 * government authority responsible for drugs regulation in Italy.
 *
 * The number has 9 digits and includes a check digit. It can also be written
 * as 6 characters in base 32, and both forms are accepted.
 *
 * Check digit:
 *
 * The check digit is the last of the 9 digits. Take the first 8 digits. Double
 * the 2nd, 4th, 6th and 8th digits. When a doubled digit is 10 or more, add its
 * two digits together, so 14 becomes 5. Add these four results and the 1st,
 * 3rd, 5th and 7th digits. The last digit of the sum is the check digit.
 *
 * A code written as 6 characters is first changed into the 9 digits. Each
 * character has a value. The digits 0 to 9 have their own value. The letters
 * follow from 10 to 31 in this order, which leaves out A, E, I and O:
 *
 *   B C D F G H J K L M N P Q R S T U V W X Y Z
 *
 * Start with 0. For each character from left to right, multiply the running
 * number by 32 and add the value of the character. Write the result with 9
 * digits, with zeros in front when it is shorter. Then check the last digit as
 * above.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#236): Require the BASE10 form to start with 0.
 * - 2021-03-22, 0.2.14 (930a532): Added.
 *
 * More information:
 *   https://www.gazzettaufficiale.it/do/atto/serie_generale/caricaPdf?cdimg=14A0566800100010110001&dgu=2014-07-18&art.dataPubblicazioneGazzetta=2014-07-18&art.codiceRedazionale=14A05668&art.num=1&art.tiposerie=SG
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const alphabet = '0123456789BCDFGHJKLMNPQRSTUVWXYZ';

const impl: Validator = {
  name: 'Italian Code for Identification of Drugs',
  localName: 'Autorizzazione all’Immissione in Commercio',
  abbreviation: 'AIC',
  examples: ['000307052', '009CVD'],
  formats: ['nnnnnnnnn', 'nccccc'],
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
    if (value.length !== 6 && value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    let base10 = value;
    if (value.length === 6) {
      // Base32 version
      const chars = value.split('');
      if (!chars.every(v => alphabet.includes(v))) {
        return { isValid: false, error: new exceptions.InvalidFormat() };
      }
      base10 = String(
        chars
          .reverse()
          .reduce((acc, v, idx) => acc + alphabet.indexOf(v) * 32 ** idx, 0),
      ).padStart(9, '0');
    }

    // Base10 version
    if (!strings.isdigits(base10)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    // AIC codes are below 100000000, so the first digit is always 0
    if (base10[0] !== '0') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [front, end] = strings.splitAt(base10, -1);

    const sum = front
      .split('')
      .map(v => parseInt(v, 10))
      .reduce((acc, v, idx) => {
        const vv = v * ((idx % 2) + 1);

        return acc + Math.floor(vv / 10) + (vv % 10);
      }, 0);

    if (String(sum % 10) !== end) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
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
