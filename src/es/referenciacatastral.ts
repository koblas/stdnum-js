/**
 * Referencia catastral (Spanish property number).
 *
 * The number identifies a property in the Spanish land registry. It has 20
 * characters: 14 for the plot, 4 for the property on that plot and two check
 * letters. What the first 14 mean depends on the kind of property, and isn't
 * checked. They can include the letter Ñ.
 *
 * Source
 *   https://www.catastro.hacienda.gob.es/es-ES/referencia_catastral.html
 *   https://trellat.es/validar-la-referencia-catastral-en-javascript/
 *     (check letters)
 *
 * OTHER
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const ALPHABET = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
const WEIGHTS = [13, 15, 12, 5, 4, 17, 9, 21, 3, 7, 1];

// Digits count as themselves, and letters from A = 1 to Z = 27
function checkLetter(part: string): string {
  const sum = [...part].reduce((acc, c, idx) => {
    const n = strings.isdigits(c) ? Number(c) : ALPHABET.indexOf(c) + 1;

    return acc + n * WEIGHTS[idx];
  }, 0);

  return 'MQWERTYUIOPASDFGHJKLBZX'[sum % 23];
}

const impl: Validator = {
  name: 'Spanish Property Number',
  localName: 'Referencia catastral',
  abbreviation: 'Referencia catastral',
  examples: ['9872023VH5797S0001WX'],
  formats: ['ccccccc ccccccc cccc aa'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 7, 14, 18).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 20) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^[0-9A-ZÑ]{18}[A-Z]{2}$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [first, second, property, check] = strings.splitAt(value, 7, 14, 18);

    if (
      checkLetter(first + property) + checkLetter(second + property) !==
      check
    ) {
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
