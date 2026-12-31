/**
 * NIF, sometimes N.I.F. (Numéro d'Identification Fiscale, Algeria tax number).
 *
 * The Algerian tax authorities adopted the NIF in 2006 to replace the NIS
 * number.
 *
 * The NIF applies to physical persons, legal persons, legal entities,
 * administrative entities, local branches for foreign companies, associations,
 * professional organizations and others.
 *
 * The NIF has 15 digits. Sometimes it has 20 digits, to represent branches or
 * secondary establishments.
 *
 * History:
 *
 * - 2023-07-09, 1.9.5 (d1231fd): Added.
 *
 * Source
 *   http://www.jecreemonentreprise.dz/index.php?option=com_content&view=article&id=612&Itemid=463&lang=fr
 *   https://www.mf.gov.dz/index.php/fr/fiscalite
 *   https://cnrcinfo.cnrc.dz/numero-didentification-fiscale-nif/
 *   https://nifenligne.mfdgi.gov.dz/
 *   http://nif.mfdgi.gov.dz/nif.asp
 *
 * ENTITY/PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

// const validRe = /^[PCGQV]{1}00[A-Z0-9]{8}$/;

// const ALPHABET = '0123456789X';

const impl: Validator = {
  name: 'Algeria tax number',
  localName: "Numéro d'Identification Fiscale",
  abbreviation: 'NIF',
  examples: ['00021600180833713010', '416001000000007'],
  formats: ['nnnnnnnnnnnnnnnnnnnn', 'nnnnnnnnnnnnnnn'],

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
    if (value.length !== 15 && value.length !== 20) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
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
