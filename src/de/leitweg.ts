/**
 * Leitweg-ID (German routing identifier for electronic invoices).
 *
 * The Leitweg-ID tells which public authority an electronic invoice is for. It
 * has up to three parts, separated by hyphens that belong to the number: 2 to 12
 * digits that start with the code of the state (01 to 16) or the federation
 * (99), an optional part of up to 30 letters and digits, and two check digits
 * (ISO 7064 MOD 97-10 over the other parts, without hyphens).
 *
 * An empty middle part ("991--35") is rejected: the second hyphen is only used
 * when there is a middle part. This differs from python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#309): Added.
 *
 * Source
 *   https://e-rechnung.service.rlp.de/fileadmin/zre-upload.rlp.de/allgemeine_Dokumente/Leitweg-ID-Formatspezifikation-v2-0-2.pdf
 *   https://leitweg-id.de/
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { mod97base10Validate, strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const leitwegRe = /^\d{2,12}(-[0-9A-Z]{1,30})?-\d{2}$/;
const regionRe = /^(0[1-9]|1[0-6]|99)/;

const impl: Validator = {
  name: 'German Routing Identifier for Electronic Invoices',
  localName: 'Leitweg-ID',
  abbreviation: 'Leitweg-ID',
  examples: ['04011000-1234512345-06', '991-03730-19'],
  formats: ['nnnnnnnn-cccccccccc-nn', 'nnn-ccccc-nn'],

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
    if (value.length < 5 || value.length > 46) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!leitwegRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!regionRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!mod97base10Validate(value.replace(/-/g, ''))) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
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
