/**
 * CI (Cédula de Identidad, Bolivian national identity card).
 *
 * The Bolivian CI is a national identity document. The number has 7 or 8 digits.
 * It can be written in three ways:
 *
 * - The number alone (e.g. 1234567).
 * - The number and a complement, a digit and a letter (e.g. 1234567-1A). SEGIP,
 *   the office that issues the cards, adds it when two people have the same
 *   number.
 * - The number, the 2 letters of a department, and an optional extension of 1 or
 *   2 characters (e.g. 1234567-SC-1).
 *
 * The rules of SEGIP say that the complement has letters and digits, but not how
 * many. The form with a digit and a letter comes from an example on a tax site.
 *
 * History:
 *
 * - 2026-12-31 (#377): Accept the number without a department.
 * - 2026-03-22, 1.11.10 (#144): Added.
 *
 * Source
 *   https://www.segip.gob.bo/fuent/2025/09/REGLAMENTO-REGISTRO-UNICO-IDENTIFICACION-PERSONAL.pdf (articles 39 and 40)
 *   https://www.lexivox.org/norms/BO-DS-N4861.html (what the card shows)
 *   https://boliviaimpuestos.com/complemento-del-carnet-de-identidad/ (example of a complement)
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

// Valid department codes for Bolivia
const VALID_DEPARTMENTS = [
  'LP', // La Paz
  'OR', // Oruro
  'PT', // Potosí
  'CB', // Cochabamba
  'CH', // Chuquisaca
  'TJ', // Tarija
  'SC', // Santa Cruz
  'BE', // Beni
  'PD', // Pando
];

// The number alone, and the number with a complement
const numberOnly = /^\d{7,8}$/;
const withComplement = /^(\d{7,8})(\d[A-Z])$/;

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

const impl: Validator = {
  name: 'Bolivian National Identity Card',
  localName: 'Cédula de Identidad',
  abbreviation: 'CI',
  examples: ['1234567', '12345671A', '1234567SC', '12345678LP', '1234567SC1'],
  formats: [
    'nnnnnnn',
    'nnnnnnnn',
    'nnnnnnn-na',
    'nnnnnnnn-na',
    'nnnnnnn-aa',
    'nnnnnnnn-aa',
    'nnnnnnn-aa-c',
    'nnnnnnnn-aa-c',
    'nnnnnnn-aa-cc',
    'nnnnnnnn-aa-cc',
  ],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    const complement = value.match(withComplement);

    if (complement) {
      return `${complement[1]}-${complement[2]}`;
    }

    // Format: XXXXXXX-DD or XXXXXXX-DD-E
    const match = value.match(/^(\d{7,8})([A-Z]{2})(\w{0,2})$/);

    if (!match) {
      return value;
    }

    const [, number, dept, ext] = match;

    if (ext) {
      return `${number}-${dept}-${ext}`;
    }

    return `${number}-${dept}`;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }

    // Basic format check: must contain only alphanumeric characters
    if (!/^[A-Z0-9]+$/i.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (numberOnly.test(value) || withComplement.test(value)) {
      return {
        isValid: true,
        compact: value,
        isIndividual: true,
        isCompany: false,
      };
    }

    // More flexible initial match to extract parts
    const basicMatch = value.match(/^(\d+)(.*)$/);

    if (!basicMatch) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [, numberPart, rest] = basicMatch;

    // Validate number part length (7 or 8 digits)
    if (numberPart.length < 7 || numberPart.length > 8) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    // Check if we have at least department code
    if (rest.length < 2) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    // Extract department and extension
    const department = rest.substring(0, 2).toUpperCase();
    const extension = rest.substring(2);

    // Department must be letters only
    if (!/^[A-Z]{2}$/.test(department)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    // Validate department code
    if (!VALID_DEPARTMENTS.includes(department)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    // Validate extension if present (alphanumeric, max 2 chars)
    if (extension.length > 2) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (extension && !/^[A-Z0-9]+$/i.test(extension)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    // Final length check
    const totalLength =
      numberPart.length + department.length + extension.length;
    if (totalLength < 9 || totalLength > 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    return {
      isValid: true,
      compact: value.toUpperCase(),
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
