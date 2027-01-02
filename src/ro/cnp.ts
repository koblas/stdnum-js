/**
 * CNP (Cod Numeric Personal, Romanian Numerical Personal Code).
 *
 * The CNP has 13 digits. It includes information on the person's gender, birth
 * date and county.
 *
 * The first digit gives the sex and, for 1 to 6, the century of birth. 7 and 8
 * mark a foreign resident and don't encode the century, so the birth date of
 * such a code can be in the 1900s or in the 2000s.
 *
 * Differs from python-stdnum, which reads these birth dates as 19xx. See
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2027-01-02: Accept 29 February 2000 in codes that start with 7 or 8.
 * - 2026-11-08, 1.14.0 (#170): Accept county codes 70 and 80-83 to match
 *   python-stdnum.
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2023-07-04, 1.6.8 (e8e3c50): Check the county code.
 * - 2021-03-30, 0.3.0 (01d2646): Added.
 *
 * Source:
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/romania-tin.pdf
 *   https://ro.wikipedia.org/wiki/Cod_numeric_personal
 *   https://github.com/vimishor/cnp-spec/blob/master/spec.md
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { isValidDateCompactYYYYMMDD, strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

// The centuries a first digit can stand for. The codes of residents (7, 8)
// don't encode the century.
const centuries: Record<string, string[]> = {
  '1': ['19'],
  '2': ['19'],
  '3': ['18'],
  '4': ['18'],
  '5': ['20'],
  '6': ['20'],
  '7': ['19', '20'],
  '8': ['19', '20'],
  '9': ['19'],
};

// The Romanian counties
const COUNTIES: Record<string, string> = {
  '01': 'Alba',
  '02': 'Arad',
  '03': 'Arges',
  '04': 'Bacau',
  '05': 'Bihor',
  '06': 'Bistrita-Nasaud',
  '07': 'Botosani',
  '08': 'Brasov',
  '09': 'Braila',
  '10': 'Buzau',
  '11': 'Caras-Severin',
  '12': 'Cluj',
  '13': 'Constanta',
  '14': 'Covasna',
  '15': 'Dambovita',
  '16': 'Dolj',
  '17': 'Galati',
  '18': 'Gorj',
  '19': 'Harghita',
  '20': 'Hunedoara',
  '21': 'Ialomita',
  '22': 'Iasi',
  '23': 'Ilfov',
  '24': 'Maramures',
  '25': 'Mehedinti',
  '26': 'Mures',
  '27': 'Neamt',
  '28': 'Olt',
  '29': 'Prahova',
  '30': 'Satu Mare',
  '31': 'Salaj',
  '32': 'Sibiu',
  '33': 'Suceava',
  '34': 'Teleorman',
  '35': 'Timis',
  '36': 'Tulcea',
  '37': 'Vaslui',
  '38': 'Valcea',
  '39': 'Vrancea',
  '40': 'Bucuresti',
  '41': 'Bucuresti - Sector 1',
  '42': 'Bucuresti - Sector 2',
  '43': 'Bucuresti - Sector 3',
  '44': 'Bucuresti - Sector 4',
  '45': 'Bucuresti - Sector 5',
  '46': 'Bucuresti - Sector 6',
  '47': 'Bucuresti - Sector 7 (desfiintat)',
  '48': 'Bucuresti - Sector 8 (desfiintat)',
  '51': 'Calarasi',
  '52': 'Giurgiu',
  '70': 'Any',
  '80': 'Unknown',
  '81': 'Unknown',
  '82': 'Unknown',
  '83': 'Unknown',
};

const VALID_COUNTIES = Object.keys(COUNTIES);

const impl: Validator = {
  name: 'Romanian Numerical Personal Code',
  localName: 'Cod Numeric Personal',
  abbreviation: 'CNP',
  examples: ['1630615123457'],
  formats: ['nnnnnnnnnnnnn'],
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
    if (value.length !== 13) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (value[0] === '0') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [first, dvalue, county] = strings.splitAt(value, 1, 7, 9);

    if (
      !centuries[first].some(cc =>
        isValidDateCompactYYYYMMDD(`${cc}${dvalue}`, true),
      )
    ) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!VALID_COUNTIES.includes(county)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [front, check] = strings.splitAt(value, -1);
    const sum = weightedSum(front, {
      weights: [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9],
      modulus: 11,
    });

    const digit = sum === 10 ? '1' : String(sum);

    if (check !== digit) {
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
