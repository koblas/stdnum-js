/**
 * NIR (French personal identification number).
 *
 * The NIR (Numero d'Inscription au Repertoire national d'identification des
 * personnes physiques) identifies a person in France. It is popularly known as
 * the "social security number" and is sometimes called an INSEE number. All
 * persons born in France are registered in the Repertoire national
 * d'identification des personnes physiques (RNIPP) and assigned a NIR.
 *
 * The number has 15 digits. The first digit gives the gender. Then come 2
 * digits for the year of birth, 2 for the month of birth, 5 for the place of
 * birth (COG), 3 for a serial number and 2 check digits.
 *
 * Check digit:
 *
 * The last two characters are the check digits. Read the first 13 characters
 * as one number. Characters 6 and 7 can be 2A or 2B (Corsica): replace 2A
 * with 19 and 2B with 18 first. Divide the number by 97 and take the
 * remainder. Subtract the remainder from 97. The result, written with two
 * digits, is the check digits: 7 is written 07. The check digits go from 01
 * to 97.
 *
 * History:
 *
 * - 2023-06-02, 1.5.1 (63f3d7a): Correct the check for the departments 2A and
 *   2B.
 * - 2021-01-06, 0.2.6 (a13347b): Added.
 *
 * More information:
 *   https://www.insee.fr/en/metadonnees/definition/c1409
 *   https://en.wikipedia.org/wiki/INSEE_code
 *   http://resoo.org/docs/_docs/regles-numero-insee.pdf
 *   https://fr.wikipedia.org/wiki/Numéro_de_sécurité_sociale_en_France
 *   https://xml.insee.fr/schema/nir.html
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' .');
}

const impl: Validator = {
  name: 'French Personal Identification Number',
  localName: 'Numéro d’Inscription au RNIPP',
  abbreviation: 'NIR',
  examples: ['295109912611193', '186022A21532523'],
  formats: ['n nn nn nc nnn nnn nn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 1, 3, 5, 7, 10, 13).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 15) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const [pre, dept, post, check] = strings.splitAt(value, 5, 7, 13);

    if (
      !strings.isdigits(pre) ||
      !strings.isdigits(post) ||
      !strings.isdigits(check)
    ) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    // eslint is broken on this variable
    // eslint-disable-next-line no-useless-assignment
    let add = '';
    if (dept === '2A') {
      add = '19';
    } else if (dept === '2B') {
      add = '18';
    } else if (strings.isdigits(dept)) {
      add = dept;
    } else {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const sum = parseInt(`${pre}${add}${post}`, 10) % 97;

    if (String(97 - sum).padStart(2, '0') !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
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
