/**
 * RCS (Registre du commerce et des sociétés, French trade register number).
 *
 * The number is "RCS", the city of the registry, a letter for the kind of
 * business and the SIREN. The letter is A for traders, B for commercial
 * companies, C for economic interest groups (GIE) and D for civil companies.
 *
 * The result is in upper case. The city may contain spaces, but it isn't checked
 * against a list. This differs from python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#309): Added.
 *
 * Source
 *   https://entreprendre.service-public.fr/vosdroits/F31190
 *   https://greffe-tc-paris.fr/procedure_sheet_download/mentionsrcsimmatsc
 *     (letter D)
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import * as siren from './siren';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, error] = strings.cleanUnicode(input, '');

  return [value.replace(/\s+/g, ' '), error];
}

const rcsRe = /^RCS (\p{L}[\p{L}'. -]*) ([A-D]) ?(\d(?:[ .]?\d){8})$/u;

// The city, the letter and the SIREN, or null if the format is wrong
function parse(value: string): [string, string, string] | null {
  const match = rcsRe.exec(value);

  return match && [match[1], match[2], match[3].replace(/[ .]/g, '')];
}

const impl: Validator = {
  name: 'French Trade Register Number',
  localName: 'Registre du commerce et des sociétés',
  abbreviation: 'RCS',
  examples: ['RCS NANCY B 323159715'],
  formats: ['RCS aaaaa a nnn nnn nnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    const parts = parse(value);

    return parts ? `RCS ${parts.join(' ')}` : value;
  },

  format(input: string): string {
    const [value] = clean(input);
    const parts = parse(value);

    return parts
      ? `RCS ${parts[0]} ${parts[1]} ${siren.format(parts[2])}`
      : value;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }

    const parts = parse(value);
    if (!parts) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const result = siren.validate(parts[2]);
    if (!result.isValid) {
      return result;
    }

    return {
      isValid: true,
      compact: `RCS ${parts.join(' ')}`,
      isIndividual: parts[1] === 'A',
      isCompany: parts[1] !== 'A',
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
