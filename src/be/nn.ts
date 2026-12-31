/**
 * NN, NISS, RRN (Belgian national number).
 *
 * The national registration number (Rijksregisternummer, Numéro de registre
 * national, Nationalregisternummer) is a unique identification number for
 * natural persons who are registered in Belgium.
 *
 * The number has 11 digits and includes the person's date of birth and gender.
 * The first 6 digits are the date of birth in the format YYMMDD. The next 3
 * digits count the people born on the same date, separated by sex (odd for
 * males and even for females). The final 2 digits are a check number based on
 * the 9 preceding digits.
 *
 * A month or day that was not known when the number was assigned is written
 * as 00. Unlike python-stdnum, a day past the end of the month (such as 02-30)
 * is rejected: python-stdnum treats it as an unknown day, but the IBZ rules
 * only use 00 for that.
 *
 * Check digit:
 *
 * The check number is the last 2 digits. Read the first 9 digits as one number.
 * For a birth year of 2000 or later, write a 2 in front of the 9 digits first.
 * Divide the number by 97 and take the remainder. Subtract the remainder from
 * 97. The result is the check number, so it is always between 01 and 97.
 *
 * The number holds only the last 2 digits of the birth year, so both centuries
 * are tried. The number is valid when one of them gives the check number.
 *
 * - The calculation without the 2 is tried when the first 6 digits are a
 *   calendar date in the 1900s.
 * - The calculation with the 2 is tried when the first 6 digits are a calendar
 *   date in the 2000s that is not after tomorrow.
 * - When the month or the day is 00, the date is not checked. The calculation
 *   without the 2 is always tried. The calculation with the 2 is tried when the
 *   year in the 2000s has already started.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#229): Accept day 00 for an unknown day of birth.
 * - 2026-11-10, 1.16.0 (#228): Reject the BIS month offsets.
 * - 2022-07-05, 1.4.1 (bfb234d): Added.
 *
 * Source
 *  https://nl.wikipedia.org/wiki/Rijksregisternummer
 *  https://fr.wikipedia.org/wiki/Numéro_de_registre_national
 *  https://www.ibz.rrn.fgov.be/sites/default/files/documents/nl/rijksregister/onderrichtingen/IT-lijst/IT000_Rijksregisternummer.pdf
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { validStructure, validChecksum } from './personIdentifierHelpers';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

const impl: Validator = {
  name: 'Belgian National Number',
  localName: 'Numéro National',
  abbreviation: 'NN, RN',
  examples: ['88022999990'],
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
    return value;
  },
  validate(input: string): ValidateReturn {
    const value = impl.compact(input);

    if (!strings.isdigits(value) || parseInt(value, 10) <= 0) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (value.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!validStructure(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    // Months above 12 (+20, +40) are only used by BIS numbers
    if (parseInt(value.slice(2, 4), 10) > 12) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    if (!validChecksum(value)) {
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
