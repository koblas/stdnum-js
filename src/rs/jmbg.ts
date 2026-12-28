/**
 * ЈМБГ (Јединствени матични број грађана, Serbian Unique Master Citizen
 * Number).
 *
 * The number is checked the same way as the JMBG of Bosnia and Herzegovina
 * (see ba/jmbg).
 *
 * Source
 *   https://en.wikipedia.org/wiki/Unique_Master_Citizen_Number
 */
import { Validator } from '../types';
import * as jmbg from '../ba/jmbg';

const impl: Validator = {
  ...jmbg,
  name: 'Serbian Unique Master Citizen Number',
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
