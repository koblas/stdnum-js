/**
 * ICE (the company part of the Moroccan company identification number).
 *
 * The ICE (Identifiant Commun de l'Entreprise) has 15 digits: 9 for the
 * company, 4 for the establishment and 2 check digits. This validator checks
 * the first 9 digits alone, which identify the company. They have no check
 * digit of their own, so only the length and the digits are checked. For the
 * full number, see ma/ice.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the local name from "Numero d'Entreprise" to
 *   "Numéro d'Entreprise".
 * - 2021-11-25, 1.2.1 or earlier (64a1668): Added.
 * - 2021-10-28, 1.2.1 or earlier (4bc70ed): Added.
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' .');
}

const impl: Validator = {
  name: 'Moroccan Company Number',
  localName: "Numéro d'Entreprise",
  examples: ['001512572'],
  formats: ['nnnnnnnnn'],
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
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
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
