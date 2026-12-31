/**
 * JMBG (Macedonian Unique Master Citizen Number).
 *
 * History:
 *
 * - 2021-11-19, 1.2.1 or earlier (7840339): Added.
 *
 * Source:
 *   https://en.wikipedia.org/wiki/Unique_Master_Citizen_Number
 */

import { Validator } from '../types';
import * as jmbg from '../ba/jmbg';

const impl: Validator = {
  ...jmbg,
  name: 'Macedonian Unique Master Citizen Number',
  localName: 'Единствен матичен број на граѓанинот',
  abbreviation: 'ЕМБГ',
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
