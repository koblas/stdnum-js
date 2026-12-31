/**
 * RIF (Registro Único de Información Fiscal, Venezuelan VAT number).
 *
 * The Registro Único de Información Fiscal (RIF) is the Venezuelan fiscal
 * registration number. The number has 10 characters: a letter, 8 digits and a
 * check digit. The letter gives the type of holder:
 *
 * - V: a natural person born in Venezuela
 * - E: a foreign natural person
 * - J: a company
 * - P: a foreign natural person, registered with a passport
 * - G: government
 * - C: a commune or communal council
 *
 * SENIAT, the tax office, has used the letter C since August 2015. Before that,
 * these organizations had the letter J.
 *
 * History:
 *
 * - 2026-12-31 (#392): Mark numbers starting with P as a person.
 * - 2026-12-31 (#374): Accept the letter C for communes and councils.
 * - 2020-11-28, 0.0.9 (b5b7852): Added.
 *
 * Source
 * https://elestimulo.com/venezuela/2015-08-15/seniat-imprime-primer-rif-para-comunas-con-la-letra-c/ (letter C)
 * https://es.wikipedia.org/wiki/Registro_%C3%9Anico_de_Informaci%C3%B3n_Fiscal (value of C in the check digit)
 * https://wiki.scn.sap.com/wiki/display/CRM/Venezuela
 * VAT
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

//  Known number types and their corresponding value in the check
//  digit calculation
const companyTypes: Record<string, number> = {
  V: 4, // natural person born in Venezuela
  E: 8, // foreign natural person
  J: 12, // company
  P: 16, // natural person with a passport
  G: 20, // government
  C: 12, // commune or communal council
};

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Venezuelan VAT Number',
  localName: 'Registro Único de Información Fiscal',
  abbreviation: 'RIF',
  examples: ['V114702834', 'C123456784'],
  formats: ['a-nnnnnnnn-n'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 1, 9).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value.slice(1))) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    const [ctype, body, check] = strings.splitAt(value, 1, 9);
    const first = companyTypes[ctype];
    if (first === undefined) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const digit =
      (first +
        weightedSum(body, {
          weights: [3, 2, 7, 6, 5, 4, 3, 2],
          modulus: 11,
        })) %
      11;

    if ('00987654321'[digit] !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: ['V', 'E', 'P'].includes(ctype),
      isCompany: ['J', 'G', 'C'].includes(ctype),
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
