/**
 * BRIN number (Basisregistratie Instellingen, Dutch school number).
 *
 * The number identifies a school or another educational institution. It has two
 * digits and two letters, such as 05KO. Two more digits can follow for the
 * location (vestiging), such as 07NU00. The official names are now
 * instellingscode (4 characters) and vestigingscode (6 characters). Whether the
 * school exists isn't checked.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://wetten.overheid.nl/BWBR0043632/ (instellingscode)
 *   https://wetten.overheid.nl/BWBR0046350/ (article 5.1, vestigingscode)
 *   https://www.duo.nl/open_onderwijsdata/images/toelichting-organisaties.pdf
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

const impl: Validator = {
  name: 'Dutch School Identification Number',
  localName: 'BRIN-nummer',
  abbreviation: 'BRIN',
  examples: ['05KO', '07NU00'],
  formats: ['nnaa', 'nnaann'],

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
    if (value.length !== 4 && value.length !== 6) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^\d{2}[A-Z]{2}(\d{2})?$/.test(value)) {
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
