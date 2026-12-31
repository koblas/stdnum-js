/**
 * NIC (Sri Lankan National Identity Card number).
 *
 * The National Identity Card (abbreviation: NIC) is the identity document in
 * use in Sri Lanka. All Sri Lankan citizens who are fifteen years of age and
 * older must have an NIC. The Department for Registration of Persons issues
 * NICs. The Registration of Persons Act No.32 of 1968, as amended by Act Nos
 * 28 and 37 of 1971 and Act No.11 of 1981, sets the rules for issuing and
 * using NICs.
 *
 * The number has 9 digits followed by the letter V or X, or 12 digits.
 *
 * History:
 *
 * - 2024-03-10, 1.10.3 (8365a47): Added.
 *
 * source:
 * https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka)
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Sri Lankan National Identity Card Number',
  localName: 'NIC Number',
  examples: ['199439848733', '942281632V'],
  formats: ['nnnnnnnnnnnn', 'nnnnnnnnnv', 'nnnnnnnnnx'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);
    // NIC has better readability without any additional formattings
    return value.toLowerCase();
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }

    if (value.length !== 10 && value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    // Check if NIC matches the specified patterns (check for both old format & new format )
    if (!/^[\d]{9}[vVxX]$|^[\d]{12}$/.test(value)) {
      return {
        isValid: false,
        error: new exceptions.InvalidFormat('Invalid NIC format'),
      };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
      isCompany: false,
    };
  },
};

export const { name, localName, examples, formats, validate, format, compact } =
  impl;
