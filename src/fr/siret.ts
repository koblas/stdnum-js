/**
 * SIRET (a French company establishment identification number).
 *
 * The SIRET (Système d'Identification du Répertoire des Établissements) is a 14
 * digit number that identifies an establishment or facility of a French
 * company. The numbers are checked with the Luhn algorithm, except those of La
 * Poste.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#239): Accept dots as separators.
 * - 2026-11-08, 1.13.1 (#196): Check the SIREN part of the number.
 * - 2023-07-04, 1.6.11 (4183e5c): Accept the numbers of La Poste, which have
 *   their own check.
 * - 2021-01-06, 0.2.6 (a13347b): Added.
 *
 * Sources:
 *   https://fr.wikipedia.org/wiki/Système_d'identification_du_répertoire_des_établissements
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { luhnChecksumValidate, weightedSum } from '../util/checksum';
import { validate as sirenValidate } from './siren';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -/.');
}

const impl: Validator = {
  name: 'French Company Establishment Identification Number',
  localName: "Système d'Identification du Répertoire des Établissements",
  abbreviation: 'SIRET',
  examples: ['73282932000074'],
  formats: ['nnn nnn nnn nnnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3, 6, 9).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 14) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (value.startsWith('356000000') && value !== '35600000000048') {
      const sum = weightedSum(value, {
        weights: [1],
        modulus: 5,
      });
      if (sum !== 0) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
    } else if (!luhnChecksumValidate(value)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    // The first 9 digits are the SIREN, which has its own check digit
    const siren = sirenValidate(value.substring(0, 9));
    if (!siren.isValid) {
      return siren;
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
