/**
 * CAE (Código de Actividad y del Establecimiento, Spanish excise number).
 *
 * The number is given to businesses that handle goods under excise duty, for
 * one activity at one site. It has 13 characters: "ES000", the two-digit code
 * of the tax office (01 to 56), a two-character activity code, three digits and
 * a control letter. How the letter is calculated isn't published.
 *
 * Only the shape of the activity code is checked. The official list has changed
 * several times, so a fixed list would reject new numbers. This differs from
 * python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#310): Added.
 *
 * Source
 *   https://www.boe.es/buscar/act.php?id=BOE-A-2007-20637 (annex XLII)
 *   https://www.boe.es/buscar/doc.php?id=BOE-A-2019-2144
 *   https://www.boe.es/buscar/doc.php?id=BOE-A-2025-1732
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const caeRe = /^ES000\d{2}[A-Z][0-9A-Z]\d{3}[A-Z]$/;
const officeRe = /^(0[1-9]|[1-4]\d|5[0-6])$/;

const impl: Validator = {
  name: 'Spanish Excise Number',
  localName: 'Código de Actividad y del Establecimiento',
  abbreviation: 'CAE',
  examples: ['ES00008V1488Q'],
  formats: ['ES000nnacnnna'],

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
    if (value.length !== 13) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!caeRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!officeRe.test(value.slice(5, 7))) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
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
