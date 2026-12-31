/**
 * RUN (Rol Único Nacional, the Chilean national identification number).
 *
 * The Civil Registry gives the number to Chileans and to foreigners who live
 * in Chile. It is also their tax number, the RUT (Rol Único Tributario). It is
 * on the national identity card and the driver's license.
 *
 * The number has 7 or 8 digits followed by a check digit, which can be the
 * letter K. It is checked the same way as the RUT.
 *
 * History:
 *
 * - 2026-12-31 (#386): Mark the RUN as a person.
 * - 2026-12-31 (#378): Change the local name from "Rol Único Nacional " to "Rol
 *   Único Nacional".
 * - 2021-11-19, 1.2.1 or earlier (7840339): Added.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/chile-tin.pdf
 *
 * PERSON
 */

import * as rut from './rut';

import { Validator, ValidateReturn } from '../types';

const impl: Validator = {
  ...rut,
  name: 'Chilean National Identification Number',
  localName: 'Rol Único Nacional',
  abbreviation: 'RUN',

  validate(input: string): ValidateReturn {
    const result = rut.validate(input);

    // Only people have a RUN
    return result.isValid ? { ...result, isCompany: false } : result;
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
