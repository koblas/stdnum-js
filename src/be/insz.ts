/**
 * The Belgian Social Security Identification Number is an 11 digit number.
 * It can be either a National Register Number (NN, NISS) or BIS.
 *
 * Check digit:
 *
 * The number is checked the same way as be/nn and be/bis. It is valid when it
 * passes as either of the two. The last two digits are the check digits.
 *
 * Read the first 9 digits as one number. For a birth year from 1900 to 1999,
 * divide that number by 97 and take the remainder. Subtract the remainder from
 * 97. The result is a number from 1 to 97. Written with two digits, it must
 * equal the check digits. For a birth year from 2000 on, write a 2 in front of
 * the 9 digits first. Then do the same calculation with that 10 digit number.
 *
 * The first two digits are only the last two digits of the birth year, so the
 * century is not known. Both 19YY and 20YY are tried, and the number passes
 * when the check digits fit one of them. A century is tried only when the
 * birth date is a real date in that century and is not in the future. When the
 * month is 00 or the day is 00, the date is not known. Then a century is tried
 * when its year is not in the future.
 *
 * In a BIS number the month has 20 or 40 added to it. The date test takes the
 * 20 or 40 off again. The calculation uses the digits as they are written.
 *
 * Sources
 *  https://fr.wikipedia.org/wiki/Numéro_de_registre_national
 *  https://www2.deloitte.com/content/dam/Deloitte/be/Documents/tax/TaxAlerts/IndividualTaxAlerts/Social%20Security%20alert%20-%20BelgianIDpro%20-%2026%20Nov%202020.pdf
 *
 * PERSON
 */

import { strings } from '../util';
import { validate as nnValidate } from './nn';
import { validate as bisValidate } from './bis';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

const impl: Validator = {
  name: 'Belgian Social Security Identification Number',
  localName: 'Identificatienummer van de Sociale Zekerheid',
  abbreviation: 'INSZ, NISS',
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
    const results = [nnValidate(input), bisValidate(input)];
    const validResult = results.find(r => r.isValid);
    if (validResult) return validResult;

    // The only case with two different error types is an invalid checksum and an
    // invalid format. The identifier with the checksum error had correct
    // formatting, so invalid checksum seems like the more descriptive error.

    const checksumErrorResult = results.find(
      r => r.error && r.error.name === 'InvalidChecksum',
    );
    return checksumErrorResult || results[0];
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
