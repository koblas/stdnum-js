/**
 * RUC (Registro Único de Contribuyentes, Peruvian tax number).
 *
 * The RUC (Registro Único de Contribuyentes) is the tax number of Peru. It is
 * assigned to legal and natural persons. The number has 11 digits. The first
 * two show the kind of number:
 *
 * - 10: a person with a national identity card (DNI). The DNI and a check digit
 *   follow.
 * - 15: a person with another identity document.
 * - 20: a legal entity.
 * - 16 and 17: no official source says who has these, so the holder is not known.
 *
 * History:
 *
 * - 2026-12-31 (#390): Tell people and companies apart.
 * - 2022-05-31, 1.3.8 (d0d5c89): Accept numbers starting with 16, and correct
 *   the check digit calculation.
 * - 2020-11-22, 0.0.9 (6525a85): Added.
 *
 * Source
 *    https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/peru-tin.pdf
 *    http://www.sunat.gob.pe/legislacion/ruc/
 *    https://consultarelruc.pe/
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Peruvian Company Tax Number',
  localName: 'Registro Único de Contribuyentes',
  abbreviation: 'RUC',
  examples: ['20512333797'],
  formats: ['nnnnnnnnnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    if (value.length === 9) {
      return strings.splitAt(value, 8).join('-');
    }
    return value;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!['10', '15', '16', '17', '20'].includes(value.slice(0, 2))) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [front, check] = strings.splitAt(value, 10);
    const sum = weightedSum(front, {
      weights: [5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
      modulus: 11,
    });

    if (String((11 - sum) % 10) !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: ['10', '15'].includes(front.slice(0, 2)),
      isCompany: front.startsWith('20'),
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
