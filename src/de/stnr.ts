/**
 * St.-Nr. (Steuernummer, German tax number).
 *
 * The Steuernummer (St.-Nr.) is a tax number that regional tax offices assign
 * to taxable individuals and organizations. The Steuerliche
 * Identifikationsnummer (IdNr) is replacing it. The regional form (per
 * Bundesland) has 10 or 11 digits. The form that is unique within Germany has
 * 13 digits. The number is made up of (part of) the Bundesfinanzamtsnummer
 * (BUFA-Nr.), a district number, a serial number and a check digit.
 *
 * There is no check digit that can be verified without knowing the tax office,
 * so only the length and the regional formats are checked. (The
 * digit-repetition rule of the IdNr does not apply to this number.)
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2026-12-31 (#378): Change the abbreviation from " St.-Nr." to "St.-Nr.".
 * - 2026-12-26, 1.17.6 (#288): Keep the first digit of the state and accept
 *   separators in format().
 * - 2026-11-10, 1.16.0 (#223): Drop the IdNr digit-repetition rule.
 * - 2022-07-27, 1.4.7 (e405cc0): Require the number to match the format of one
 *   of the states.
 * - 2022-05-04, 1.3.6 (726e7ac): Replace the check digit test with a test for a
 *   repeated digit.
 * - 2021-01-02, 0.2.6 (5f1c725): Added.
 *
 * Source
 *    https://de.wikipedia.org/wiki/Steuernummer
 *    https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/de/stnr.py
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
// import { mod11mod10Validate } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

type Match =
  | { match: false }
  | {
      match: true;
      f: string;
      b: string;
      u: string;
      p: string;
    };

type MFunc = (v: string) => Match;

function buildMatch(fmt: string, prefix: string): MFunc {
  const pattern = fmt.replace(/([FBUP])\1*/g, m => {
    return `(\\d{${m.length}})`;
  });
  const matcher = new RegExp(`^${pattern}$`);

  return (value: string): Match => {
    const m = matcher.exec(value);

    if (!m) {
      return { match: false };
    }

    return {
      match: true,
      f: `${prefix}${m[1] ?? ''}`,
      b: m[2] ?? '',
      u: m[3] ?? '',
      p: m[4] ?? '',
    };
  };
}

function buildMatcher(
  rfmt: string,
  cfmt: string,
): {
  region: MFunc;
  country: MFunc;
} {
  // Some states have a fixed digit before the tax office number. It is part of
  // the regional number, but the 13 digit form leaves it out.
  const prefix = /^\d*/.exec(rfmt)?.[0] ?? '';

  return {
    region: buildMatch(rfmt, prefix),
    country: buildMatch(cfmt, prefix),
  };
}

const REGION_FORMATS = {
  'DE-BW': buildMatcher('FFBBBUUUUP', '28FF0BBBUUUUP'),
  'DE-BY': buildMatcher('FFFBBBUUUUP', '9FFF0BBBUUUUP'),
  'DE-BE': buildMatcher('FFBBBUUUUP', '11FF0BBBUUUUP'),
  'DE-BB': buildMatcher('0FFBBBUUUUP', '30FF0BBBUUUUP'),
  'DE-HB': buildMatcher('FFBBBUUUUP', '24FF0BBBUUUUP'),
  'DE-HH': buildMatcher('FFBBBUUUUP', '22FF0BBBUUUUP'),
  'DE-HE': buildMatcher('0FFBBBUUUUP', '26FF0BBBUUUUP'),
  'DE-MV': buildMatcher('0FFBBBUUUUP', '40FF0BBBUUUUP'),
  'DE-NI': buildMatcher('FFBBBUUUUP', '23FF0BBBUUUUP'),
  'DE-NW': buildMatcher('FFFBBBBUUUP', '5FFF0BBBBUUUP'),
  'DE-RP': buildMatcher('FFBBBUUUUP', '27FF0BBBUUUUP'),
  'DE-SL': buildMatcher('0FFBBBUUUUP', '10FF0BBBUUUUP'),
  'DE-SN': buildMatcher('2FFBBBUUUUP', '32FF0BBBUUUUP'),
  'DE-ST': buildMatcher('1FFBBBUUUUP', '31FF0BBBUUUUP'),
  'DE-SH': buildMatcher('FFBBBUUUUP', '21FF0BBBUUUUP'),
  'DE-TH': buildMatcher('1FFBBBUUUUP', '41FF0BBBUUUUP'),
};

function findMatch(value: string): Match | null {
  let result: Match | null = null;

  Object.values(REGION_FORMATS).some(({ region, country }) => {
    const rResult = region(value);
    if (rResult.match) {
      result = rResult;

      return true;
    }
    const cResult = country(value);
    if (cResult.match) {
      result = cResult;

      return true;
    }

    return false;
  });

  return result;
}

const impl: Validator = {
  name: 'German Tax Number',
  localName: 'Steuernummer',
  abbreviation: 'St.-Nr.',
  examples: ['18181508155', '1420331601'],
  formats: ['nnn/nnn/nnnn n', 'nn/nnn/nnnn n'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    const match = findMatch(value);

    if (!match || !match.match) {
      return value;
    }

    return `${match.f}/${match.b}/${match.u} ${match.p}`;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (![10, 11, 13].includes(value.length)) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    // Make sure it's the same as a region
    if (findMatch(value) === null) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    // if (!mod11mod10Validate(value)) {
    //   return { isValid: false, error: new exceptions.InvalidChecksum() };
    // }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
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
