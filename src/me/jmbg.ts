/**
 * JMBG (Montenegrin Unique Master Citizen Number).
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the local name from " Јединствени матични број
 *   грађана" to "Јединствени матични број грађана".
 * - 2021-11-19, 1.2.1 or earlier (7840339): Added.
 *
 * Source:
 *   https://en.wikipedia.org/wiki/Unique_Master_Citizen_Number
 */

import { Validator } from '../types';
import * as jmbg from '../ba/jmbg';

const impl: Validator = {
  ...jmbg,
  name: 'Montenegrin Unique Master Citizen Number',
  localName: 'Јединствени матични број грађана',
  abbreviation: 'ЈМБГ',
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
