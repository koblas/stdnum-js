/**
 * TIN (Thailand Taxpayer Identification Number).
 *
 * The Taxpayer Identification Number is used for tax purposes in Thailand. The
 * number has 13 digits, and the last is a check digit. Personal income
 * taxpayers use the Personal Identification Number (IDNR), while companies use
 * the Memorandum of Association (MOA).
 *
 * Foreigners without a Personal Identification Number get one that starts with
 * 0991. Undivided estates of people who died get one too. Both count as a person
 * here.
 *
 * History:
 *
 * - 2026-12-31 (#391): Mark numbers starting with 0991 as a person.
 * - 2023-07-04, 1.7.0 (852b406): Added.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/thailand-tin.pdf
 *
 * ENTITY/PERSON
 */

import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import * as idnr from './idnr';
import * as moa from './moa';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Thailand Taxpayer Identification Number',
  localName: '',
  abbreviation: 'TIN',
  examples: ['1112034563562', '0135559012628'],
  formats: ['n-nnnn-nnnnn-nn-n', 'n-nn-n-nnn-nnnnn-n'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    if (idnr.validate(input).isValid) {
      return idnr.format(input);
    }
    return moa.format(input);
  },

  validate(input: string): ValidateReturn {
    const v1 = idnr.validate(input);
    if (v1.isValid) {
      return v1;
    }

    const v2 = moa.validate(input);
    if (v2.isValid && v2.compact.startsWith('0991')) {
      return { ...v2, isIndividual: true, isCompany: false };
    }

    return v2;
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
