/**
 * ICE (a Moroccan company establishment identification number).
 *
 * The ICE (Identifiant Commun de l'Entreprise) is a 15 digit number used to
 * identify Moroccan companies' establishments and facilities. It has 9
 * positions for the company, 4 positions for the establishment and 2 check
 * digits. The number is valid when dividing it by 97 leaves a remainder of 0,
 * the same check that python-stdnum uses.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the local name from "Identifiant Commun de
 *   l'Entreprises" to "Identifiant Commun de l'Entreprise".
 * - 2023-07-05, 1.7.1 (de31a8a): Check the check digits.
 * - 2021-10-28, 1.2.1 or earlier (4bc70ed): Added.
 *
 * Sources
 *   https://www.ice.gov.ma/
 *   https://www.ice.gov.ma/ICE/Depliant_ICE.pdf
 *   https://www.ice.gov.ma/ICE/Guide_ICE.pdf
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, mod97base10Validate } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -/');
}

const impl: Validator = {
  name: 'Moroccan Company Establishment Identification Number',
  localName: "Identifiant Commun de l'Entreprise",
  abbreviation: 'ICE',
  examples: ['001512572000078'],
  formats: ['nnnnnnnnnnnnnnn'],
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
    if (value.length !== 15) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (!mod97base10Validate(value, 0)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
