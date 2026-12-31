/**
 * CPR (personnummer, the Danish citizen number).
 *
 * The CPR is the national number that identifies Danish citizens. It is stored
 * in the Det Centrale Personregister (Civil Registration System). The number
 * has 10 digits in the format DDMMYY-SSSS. The first part is the birth date and
 * the second part is a sequence number. The first digit of the sequence number
 * indicates the century.
 *
 * The numbers used to be validated with a check digit. This was abandoned in
 * 2007 because the sequence numbers ran out. The check also can't be applied
 * only to numbers with a birth date before that, because the numbers are also
 * assigned to immigrants.
 *
 * History:
 *
 * - 2022-08-15, 1.4.8 (431eb73): Correct the birth date check: the month was
 *   off by one.
 * - 2022-07-12, 1.4.2 (b081170): Report an impossible birth date as
 *   InvalidComponent.
 * - 2021-07-15, 1.2.1 or earlier (f62c3f9): Added.
 *
 * More information:
 *
 * https://en.wikipedia.org/wiki/Personal_identification_number_(Denmark)
 * https://da.wikipedia.org/wiki/CPR-nummer
 * https://cpr.dk/
 */

import * as exceptions from '../exceptions';
import { isValidDate, buildDate, validBirthdate, strings } from '../util';
import { Validator, ValidateReturn } from '../types';

export function getBirthDate(value: string): Date {
  const [dob] = strings.splitAt(value, 6);
  const [day, month, yearStr] = strings.splitAt(dob, 2, 4);

  let year = parseInt(yearStr);

  if ('5678'.includes(value[6]) && year >= 58) {
    year += 1800;
  } else if (
    '0123'.includes(value[6]) ||
    ('49'.includes(value[6]) && year >= 37)
  ) {
    year += 1900;
  } else {
    year += 2000;
  }

  const d = buildDate(String(year), month, day);

  if (d === null || !isValidDate(String(year), month, day)) {
    throw new exceptions.InvalidComponent(
      'The number does not contain valid birth date information.',
    );
  }

  return d;
}

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -');
  if (err !== null) {
    return [value, err];
  }

  return [value, null];
}

const impl: Validator = {
  name: 'Danish Citizen Number',
  localName: 'Personnummer',
  abbreviation: 'CPR',
  examples: ['2110625629'],
  formats: ['nnnnnn-nnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 6).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    try {
      const date = getBirthDate(value);
      if (!validBirthdate(date)) {
        return {
          isValid: false,
          error: new exceptions.InvalidComponent(
            'The birth date information is valid, but this person has not been born yet.',
          ),
        };
      }
    } catch (err) {
      if (err instanceof exceptions.ValidationError) {
        return {
          isValid: false,
          error: err,
        };
      }
      return {
        isValid: false,
        error: new exceptions.InvalidComponent(String(err)),
      };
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
