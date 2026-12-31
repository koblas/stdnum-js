/**
 * IdNr (Steuerliche Identifikationsnummer, German personal tax number).
 *
 * The IdNr (or Steuer-IdNr) is a personal identification number assigned to
 * individuals in Germany for tax purposes. It is meant to replace the
 * Steuernummer. The number has 11 digits and holds no personal information.
 *
 * The first digit is never 0. Among the first 10 digits, exactly one digit
 * appears two or three times. No other digit appears more than once. When a
 * digit appears three times, the three are never all next to each other. The
 * last digit is a check digit.
 *
 * Differences from python-stdnum (see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md):
 *  - The same digit three times in a row is rejected.
 *
 * History:
 *
 * - 2026-12-31 (#406): Reject the same digit three times in a row.
 * - 2026-11-08, 1.13.1 (#193): Enforce the repeated-digit rule.
 * - 2021-01-02, 0.2.6 (5f1c725): Added.
 *
 * Source
 *   https://download.elster.de/download/schnittstellen/Pruefung_der_Steuer_und_Steueridentifikatsnummer.pdf
 *   https://de.wikipedia.org/wiki/Steuerliche_Identifikationsnummer
 *   http://www.identifikationsmerkmal.de/
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { iso7064mod10x11validate } from '../util/iso7064';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const impl: Validator = {
  name: 'German Personal Tax Number',
  localName: 'Steuerliche Identifikationsnummer',
  abbreviation: 'IdNr',
  examples: ['36574261809'],
  formats: ['nn nnn nnn nnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 2, 5, 8).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value[0] === '0') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    // In the first 10 digits exactly one digit must be repeated two or
    // three times and other digits can appear only once.
    const counter: Record<number, number> = {};

    value
      .slice(0, 10)
      .split('')
      .map(v => parseInt(v, 10))
      .forEach(v => {
        counter[v] = (counter[v] ?? 0) + 1;
      });
    const more = Object.values(counter).filter(v => v > 1);
    if (more.length !== 1 || ![2, 3].includes(more[0])) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    // The same digit is never at three places in a row
    if (/(\d)\1\1/.test(value.slice(0, 10))) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    if (!iso7064mod10x11validate(value)) {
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
