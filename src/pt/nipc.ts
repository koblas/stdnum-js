/**
 * NIPC (Número de Identificação de Pessoa Coletiva, Portuguese company number).
 *
 * The NIPC is the tax and VAT number of companies and other organizations. It has
 * 9 digits, and the last is a check digit. It is checked the same way as pt/nif.
 *
 * The first digit is 5 to 9. Numbers that start with 1 to 4 belong to people, so
 * they are not valid here. Use pt/nif to accept both.
 *
 * History:
 *
 * - 2026-12-31 (#398): Reject the numbers of people.
 * - 2021-11-19, 1.2.1 or earlier (7840339): Added.
 *
 * Source
 * https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Portugal-TIN.pdf
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import * as nif from './nif';
import { Validator, ValidateReturn } from '../types';

const impl: Validator = {
  ...nif,
  name: 'Portuguese Legal Person Identification Number',
  localName: 'Número de Identificação de Pessoa Colectiva',
  abbreviation: 'NIPC',

  validate(input: string): ValidateReturn {
    const result = nif.validate(input);

    if (result.isValid && result.isIndividual) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    return result;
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
