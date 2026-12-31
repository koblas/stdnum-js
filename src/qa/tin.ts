/**
 * TIN (رقم التعريف الضريبي, Qatari tax identification number).
 *
 * The General Tax Authority (GTA) gives this number to companies, and to people
 * who run a business. It is on the tax card and on the tax registration
 * certificate. Other people don't get one. Qatar identifies them by the number on
 * their ID card, which is `qa/qid`. The 10-digit number doesn't show whether the
 * holder is a person or a company.
 *
 * It has 10 digits. The first digit is 5, the number of Qatar among the Gulf
 * states. The next eight digits identify the taxpayer, and the last one is a check
 * digit.
 *
 * A company in the Qatar Financial Centre (QFC) has a different number, from the
 * tax department of the QFC. It is the letter T and the five digits of the
 * company's QFC licence, for example T00001. It has no check digit.
 *
 * The GTA says that the nine digits after the 5 include a check digit, but doesn't
 * publish where it is or how it is calculated. The rule below is not official. It
 * fits the numbers that companies have published, and the number on the GTA's own
 * sample certificate.
 *
 * Check digit:
 *
 * The check digit is the last digit. Leave out the 5 at the start. Double the 3rd,
 * 5th, 7th and 9th digits of the whole number. When a result has two digits, add
 * them together. Add these results, the 2nd, 4th, 6th and 8th digits and the check
 * digit. The total must be a multiple of 10.
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2026-12-30, 1.19.0 (#345): Added.
 *
 * Sources
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/qatar-tin.pdf
 *     (who gets which number, both structures and the sample certificate)
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { luhnChecksumValidate } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Qatari Tax Identification Number',
  localName: 'رقم التعريف الضريبي',
  abbreviation: 'TIN',
  examples: ['5000485011', 'T00001'],
  formats: ['nnnnnnnnnn', 'Tnnnnn'],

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

    const isQfc = value.startsWith('T');
    const [first, digits] = strings.splitAt(value, 1);

    if (value.length !== (isQfc ? 6 : 10)) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(isQfc ? digits : value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!isQfc && first !== '5') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!isQfc && !luhnChecksumValidate(digits)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: !isQfc,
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
