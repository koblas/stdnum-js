/**
 * JMBG (Slovene Unique Master Citizen Number).
 *
 * This is the same number as the EMSO (si/emso). It is kept for older code that
 * uses this name.
 *
 * History:
 *
 * - 2026-12-31 (#402): Reject numbers that have no check digit.
 * - 2021-11-19, 1.2.1 or earlier (7840339): Added.
 *
 * Source:
 *   https://en.wikipedia.org/wiki/Unique_Master_Citizen_Number
 */

import { Validator } from '../types';
import * as emso from './emso';

const impl: Validator = {
  ...emso,
  name: 'Slovene Unique Master Citizen Number',
  localName: 'Enotna Matična Številka Občana',
  abbreviation: 'EMŠO',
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
