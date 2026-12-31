/**
 * New Zealand bank account number.
 *
 * The standard format for a New Zealand bank account number is
 * BB-RRRR-AAAAAAA-SSS (B is the bank, R the branch, A the account and S the
 * suffix). BBRRRR is the national bank code. The rest is a 10 digit account
 * number, written as AAAAAAASSS.
 *
 * History:
 *
 * - 2026-12-31 (#393): Correct the check digit for six banks.
 * - 2026-11-10, 1.16.0 (#240): Accept more separator layouts.
 * - 2026-11-10, 1.16.0 (#241): Add branches from the current Payments NZ
 *   register.
 * - 2021-06-21, 1.0.2 (2679304): Added.
 *
 * Source
 *   http://www.paymentsnz.co.nz/clearing-systems/bulk-electronic-clearing-system
 *   https://www.ird.govt.nz/-/media/project/ir/home/documents/digital-service-providers/software-providers/payroll-calculations-business-rules-specifications/payroll-calculations-and-business-rules-specification.pdf
 *   https://www.paymentsnz.co.nz/resources/industry-registers/bank-branch-register/ (branches)
 *
 * Branches are checked against the allocated ranges, not the current branch
 * register, because accounts keep their numbers when a branch closes.
 *
 * Check digit:
 *
 * Each digit is multiplied by a weight. The sum must divide evenly by 11 or 10.
 * The bank decides the weights and the divisor. Most banks have two sets of
 * weights: one for account numbers below 0990000, and one for the rest. Banks
 * 09, 26, 28 and 29 add the digits of each product until one digit is left.
 * Bank 31 has no check digit.
 *
 * BANK
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

// The algorithms are from section 6 of the current Inland Revenue specification.
// It no longer lists banks 09, 26, 28, 29, 33 and 35: those, and the branches,
// are from pages 10 and 11 of the 2014 specification, no longer online:
// https://web.archive.org/web/20180203023154/http://www.ird.govt.nz/resources/d/8/d8e49dce-1bda-4875-8acf-9ebf908c6e17/rwt-nrwt-spec-2014.pdf
const bankData: Record<
  string,
  {
    algorithm: string;
    branches: [number, number][];
  }
> = {
  '01': {
    algorithm: 'AB',
    branches: [
      [1, 999],
      [1100, 1199],
      [1800, 1899],
      [6150, 6150],
    ],
  },
  '02': {
    algorithm: 'AB',
    branches: [
      [1, 999],
      [1200, 1299],
      [2025, 2055],
    ],
  },
  '04': { algorithm: 'AB', branches: [[2014, 2024]] },
  '05': { algorithm: 'AB', branches: [[8884, 8889]] },
  '03': {
    algorithm: 'AB',
    branches: [
      [1, 999],
      [1300, 1399],
      [1500, 1599],
      [1700, 1799],
      [1900, 1999],
      [5050, 5050],
      [7355, 7355],
    ],
  },
  '06': {
    algorithm: 'AB',
    branches: [
      [1, 999],
      [1400, 1499],
    ],
  },
  '08': { algorithm: 'D', branches: [[6500, 6599]] },
  '09': { algorithm: 'E', branches: [[0, 0]] },
  '10': { algorithm: 'AB', branches: [[5165, 5169]] },
  '11': {
    algorithm: 'AB',
    branches: [
      [5000, 6499],
      [6600, 8999],
    ],
  },
  '12': {
    algorithm: 'AB',
    branches: [
      [3000, 3299],
      [3400, 3499],
      [3600, 3699],
    ],
  },
  '13': { algorithm: 'AB', branches: [[4900, 4999]] },
  '14': { algorithm: 'AB', branches: [[4700, 4799]] },
  '15': { algorithm: 'AB', branches: [[3900, 3999]] },
  '16': { algorithm: 'AB', branches: [[4400, 4499]] },
  '17': { algorithm: 'AB', branches: [[3300, 3399]] },
  '18': { algorithm: 'AB', branches: [[3500, 3599]] },
  '19': { algorithm: 'AB', branches: [[4600, 4649]] },
  '20': { algorithm: 'AB', branches: [[4100, 4199]] },
  '21': { algorithm: 'AB', branches: [[4800, 4899]] },
  '22': { algorithm: 'AB', branches: [[4000, 4049]] },
  '23': { algorithm: 'AB', branches: [[3700, 3799]] },
  '24': { algorithm: 'AB', branches: [[4300, 4349]] },
  '25': { algorithm: 'F', branches: [[2500, 2599]] },
  '26': { algorithm: 'G', branches: [[2600, 2699]] },
  '27': { algorithm: 'AB', branches: [[3800, 3849]] },
  '28': { algorithm: 'G', branches: [[2100, 2149]] },
  '29': { algorithm: 'G', branches: [[2150, 2299]] },
  '30': { algorithm: 'AB', branches: [[2900, 2949]] },
  '31': { algorithm: 'X', branches: [[2800, 2849]] },
  '33': { algorithm: 'F', branches: [[6700, 6799]] },
  '35': { algorithm: 'AB', branches: [[2400, 2499]] },
  '38': { algorithm: 'AB', branches: [[9000, 9499]] },
  '88': { algorithm: 'AB', branches: [[8800, 8805]] },
};

// With sumDigits, the digits of each product are added until one digit is left
const algorithms: Record<
  string,
  { weights: number[]; modulus: number; sumDigits?: boolean }
> = {
  A: {
    weights: [0, 0, 6, 3, 7, 9, 0, 0, 10, 5, 8, 4, 2, 1, 0, 0, 0, 0],
    modulus: 11,
  },
  B: {
    weights: [0, 0, 0, 0, 0, 0, 0, 0, 10, 5, 8, 4, 2, 1, 0, 0, 0, 0],
    modulus: 11,
  },
  C: {
    weights: [3, 7, 0, 0, 0, 0, 9, 1, 10, 5, 3, 4, 2, 1, 0, 0, 0, 0],
    modulus: 11,
  },
  D: {
    weights: [0, 0, 0, 0, 0, 0, 0, 7, 6, 5, 4, 3, 2, 1, 0, 0, 0, 0],
    modulus: 11,
  },
  E: {
    weights: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 4, 3, 2, 0, 0, 0, 1],
    modulus: 11,
    sumDigits: true,
  },
  F: {
    weights: [0, 0, 0, 0, 0, 0, 0, 1, 7, 3, 1, 7, 3, 1, 0, 0, 0, 0],
    modulus: 10,
  },
  G: {
    weights: [0, 0, 0, 0, 0, 0, 0, 1, 3, 7, 1, 3, 7, 1, 0, 3, 7, 1],
    modulus: 10,
    sumDigits: true,
  },
  X: {
    weights: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    modulus: 1,
  },
};

function checksum(
  value: string,
  { weights, modulus, sumDigits }: (typeof algorithms)[string],
): number {
  if (!sumDigits) {
    return weightedSum(value, { weights, modulus });
  }

  // weightedSum() can add the digits only once, which leaves 49 as 13, not 4
  const sum = weights.reduce((acc, weight, idx) => {
    const product = weight * Number(value[idx]);

    return acc + (product > 9 ? ((product - 1) % 9) + 1 : product);
  }, 0);

  return sum % modulus;
}

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [valueA, err] = strings.cleanUnicode(input, '');

  if (err !== null) {
    return [valueA, err];
  }
  // Separators are spaces or dashes (cleanUnicode turns en dashes into '-')
  const parts = valueA.trim().replace(/ /g, '-').split('-');

  // With 4 parts, zero pad each one to its full length
  if (parts.length === 4) {
    return [
      [
        parts[0].padStart(2, '0'),
        parts[1].padStart(4, '0'),
        parts[2].padStart(7, '0'),
        parts[3].padStart(3, '0'),
      ].join(''),
      null,
    ];
  }

  // Otherwise only the suffix (after the first 13 digits) is zero padded
  const value = parts.join('');

  return [`${value.slice(0, 13)}${value.slice(13).padStart(3, '0')}`, null];
}

const impl: Validator = {
  name: 'New Zealand Bank Account Number',
  localName: 'Bank Account Number',
  examples: ['0109020068389000'],
  formats: ['nn-nnnn-nnnnnnn-nnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 2, 6, -3).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 16) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [bank, branch, account, suffix] = strings.splitAt(value, 2, 6, -3);

    const bankInfo = bankData[bank];
    if (!bankInfo) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    const bnum = parseInt(branch, 10);
    if (!bankInfo.branches.some(pair => bnum >= pair[0] && bnum <= pair[1])) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    let alg = bankInfo.algorithm;
    if (alg === 'AB') {
      alg = parseInt(account, 10) < 990000 ? 'A' : 'B';
    }

    const algInfo = algorithms[alg];
    if (!algInfo) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    if (checksum(`${bank}${branch}0${account}0${suffix}`, algInfo) !== 0) {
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
