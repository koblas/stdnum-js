/**
 * NTN (National Tax Number, Pakistani tax number).
 *
 * The tax office uses this number for income tax. For a Pakistani with an ID
 * card, it is the 13 digit number of the card (CNIC). Companies and
 * associations of persons have a 7 digit NTN, and so do foreigners who register.
 * So a 7 digit number doesn't show whether the holder is a person or a company.
 *
 * A 13 digit number is checked as in pk/cnic. For a 7 digit number, only the
 * length and the digits are checked. The check digit that can follow it after
 * a dash is not accepted.
 *
 * History:
 *
 * - 2026-12-31 (#394): Mark 7-digit numbers as person or company.
 * - 2026-12-31 (#354): Accept the CNIC of individuals.
 * - 2021-05-26, 1.0.0 (d34c2ce): Added.
 *
 * Source
 *    https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/pakistan-tin.pdf
 *    https://www.fbr.gov.pk/categ/register-income-tax/51147/30846/71148
 *    https://e.fbr.gov.pk/SOP/IRIS/Iris_FAQs.pdf
 *
 * ENTITY/PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import * as cnic from './cnic';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Pakistani National Tax Number',
  localName: 'National Tax Number',
  abbreviation: 'NTN',
  examples: ['1234567', '1234512345671'],
  formats: ['nnnnnnn', 'nnnnn-nnnnnnn-n'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    if (value.length === 13) {
      return cnic.format(value);
    }

    return value;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length === 13) {
      return cnic.validate(value);
    }
    if (value.length !== 7) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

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
