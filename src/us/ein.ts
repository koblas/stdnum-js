/**
 * EIN (U.S. Employer Identification Number).
 *
 * The Employer Identification Number, also known as the Federal Employer
 * Identification Number (FEIN), identifies a business entity in the United
 * States. It is issued to anyone who has to pay withholding taxes on employees.
 *
 * History:
 *
 * - 2020-11-28, 0.0.9 (37609cb): Added.
 *
 * Sources:
 *    https://en.wikipedia.org/wiki/Social_Security_number
 *    https://www.ssa.gov/employer/verifySSN.htm
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

// https://www.irs.gov/businesses/small-businesses-self-employed/how-eins-are-assigned-and-valid-ein-prefixes

const prefixes = [
  // Brookhaven
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '11',
  '13',
  '14',
  '16',
  '21',
  '22',
  '23',
  '25',
  '34',
  '51',
  '52',
  '54',
  '55',
  '56',
  '57',
  '58',
  '59',
  '65',
  // Andover
  '10',
  '12',
  // Fresno"
  '15',
  '24',
  // Internet
  '20',
  '26',
  '27',
  '45',
  '46',
  '47',
  '81',
  '82',
  '83',
  '84',
  // Cincinnati
  '30',
  '32',
  '35',
  '36',
  '37',
  '38',
  '61',
  // Small Business Administration (SBA)
  '31',
  // Philadelphia
  '33',
  '39',
  '41',
  '42',
  '43',
  '46',
  '48',
  '62',
  '63',
  '64',
  '66',
  '68',
  '71',
  '72',
  '73',
  '74',
  '75',
  '76',
  '77',
  '85',
  '86',
  '87',
  '88',
  '91',
  '92',
  '93',
  '98',
  '99',
  // Kansas City
  '40',
  '44',
  // Austin
  '50',
  '53',
  // Atlanta
  '60',
  '67',
  // Ogden
  '80',
  '90',
  // Memphis
  '94',
  '95',
];

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, '- ');
}

const impl: Validator = {
  name: 'U.S. Employer Identification Number',
  localName: 'Employer Identification Number',
  abbreviation: 'EIN',
  examples: ['536904399'],
  formats: ['nn-nnnnnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 2).join('-');
  },

  /**
   * Check if the number is a valid EIN number.
   * This checks the length, formatting and other contraints. It does not check
   * for control letter.
   */
  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    // if (invalidSSN.includes(value)) {
    //   return { isValid: false, error: new exceptions.InvalidComponent() };
    // }
    if (!prefixes.includes(value.slice(0, 2))) {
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
