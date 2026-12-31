/**
 * PIB (Poreski Identifikacioni Broj, Montenegro tax number).
 *
 * The number has 8 digits. Companies have one, and so do people who work for
 * themselves, such as lawyers. The number doesn't show which. Other people use
 * their 13-digit personal number, which is me/jmbg.
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2023-07-06, 1.9.0 (828d205): Added.
 *
 * Source
 *   https://wapi.gov.me/download/5da6b192-28f0-4a85-a076-7e184b3ebea0?version=1.0 (draft of the 2026 rules)
 *   http://www.pretraga.crps.me:8083/
 *   https://www.vatify.eu/montenegro-vat-number.html
 *
 * PERSON/ENTITY
 */
import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Montenegro tax number',
  localName: 'Poreski Identifikacioni Broj',
  abbreviation: 'PIB',
  examples: ['02000989'],
  formats: ['nnnnnnnn'],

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
    if (value.length !== 8) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check] = strings.splitAt(value, 7);

    const sum = weightedSum(front, {
      weights: [8, 7, 6, 5, 4, 3, 2],
      modulus: 11,
    });

    if (String(((11 - sum) % 11) % 10) !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
