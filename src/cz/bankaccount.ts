/**
 * Číslo účtu (Czech bank account number).
 *
 * The number has an optional prefix of up to 6 digits, an account of 2 to 10
 * digits and the 4-digit code of the bank: 19-2000145399/0800. The prefix and
 * the account must each pass a modulus 11 check, and the account needs at least
 * two digits other than 0. compact() adds the leading zeros.
 *
 * The bank code isn't checked against a list. This and the two digits differ
 * from python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * The number has no digit that is set apart as a check digit. The prefix and
 * the account are each tested on their own, in the same way. The prefix is
 * first filled with leading zeros to 6 digits, and the account to 10 digits.
 *
 * Start at the last digit of the part and move to the left. Multiply the
 * digits by these weights, in this order:
 *
 *   1, 2, 4, 8, 5, 10, 9, 7, 3, 6
 *
 * So the last digit is multiplied by 1, the one before it by 2, and so on. The
 * prefix has 6 digits and uses the first 6 weights. Add the results. Divide
 * the sum by 11. The part passes when the remainder is 0. A prefix of only
 * zeros passes. The bank code takes no part in the test.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#316): Added.
 *
 * Source
 *   https://www.cnb.cz/export/sites/cnb/en/legislation/.galleries/decrees/decree_169_2011.pdf
 *     (Decree 169/2011)
 *
 * BANK
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

const accountRe = /^(?:(\d{1,6})-)?(\d{2,10})\/(\d{4})$/;

/** Add the zeros that may be left out, if the value has the right shape */
function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, error] = strings.cleanUnicode(input, ' ');
  const match = accountRe.exec(value);

  if (error || !match) {
    return [value, error];
  }

  const [, prefix = '', account, bank] = match;

  return [
    `${prefix.padStart(6, '0')}-${account.padStart(10, '0')}/${bank}`,
    null,
  ];
}

function isValidPart(digits: string): boolean {
  return (
    weightedSum(digits, {
      reverse: true,
      weights: [1, 2, 4, 8, 5, 10, 9, 7, 3, 6],
      modulus: 11,
    }) === 0
  );
}

const impl: Validator = {
  name: 'Czech Bank Account Number',
  localName: 'Číslo účtu',
  abbreviation: 'Číslo účtu',
  examples: ['000019-2000145399/0800'],
  formats: ['nnnnnn-nnnnnnnnnn/nnnn'],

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

    const match = accountRe.exec(value);

    if (!match) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [, prefix, account] = match;

    if (account.replace(/0/g, '').length < 2) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!isValidPart(prefix) || !isValidPart(account)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
