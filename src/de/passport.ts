/**
 * Passport (German passport number).
 *
 * The number of a Reisepass has 9 characters. It starts with C, F, G, H, J or
 * K, followed by letters or digits. The MRZ check digit and a trailing letter
 * may follow. The number of a provisional passport (vorläufiger Reisepass) has
 * 8 characters: A or B followed by seven digits.
 *
 * History:
 *
 * - 2026-12-28, 1.18.2 (#329): Change the local name from "Ausweisen" to
 *   "Reisepass".
 * - 2026-11-10, 1.16.0 (#175): Accept numbers of 8 characters: A or B and 7
 *   digits.
 * - 2023-04-15, 1.5.0 (a472805): Added.
 *
 * Source
 *   https://www.marktflecken-Villmar.de/fileadmin/villmar/downloads/ausweisrecht/Seriennummer-des-Personalausweises.pdf
 *   https://learn.microsoft.com/en-us/microsoft-365/compliance/sit-defn-germany-passport-number?view=o365-worldwide
 *   https://en.wikipedia.org/wiki/German_passport
 *   https://www.bmi.bund.de/SharedDocs/downloads/DE/veroeffentlichungen/themen/moderne-verwaltung/ausweise/personalausweis-seriennummer.pdf?__blob=publicationFile&v=15
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp =
  /^(?:([CFGHJK][0-9CFGHJKLMNPRTVWXYZ]{8})([0-9]?)[A-Z]?|[AB]\d{7})$/;

const impl: Validator = {
  name: 'German Passport Number',
  localName: 'Reisepass',
  abbreviation: 'Passport',
  examples: ['C01X00T47', 'C01X00T478', 'CZ6311T472D'],
  formats: ['acccccccc', 'accccccccc', 'accccccccna', 'annnnnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return value;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }

    if (value.length < 8 || value.length > 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    const match = value.match(idRegexp);
    if (!match) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    // Checksum is optional -- present in the matchine readable form, not in the human
    if (match[2]) {
      const [issue, issueCheck] = [match[1], match[2]];

      const issueSum = weightedSum(issue, {
        weights: [7, 3, 1],
        modulus: 10,
      });

      if (String(issueSum) !== issueCheck) {
        return {
          isValid: false,
          error: new exceptions.InvalidChecksum('issue.checksum'),
        };
      }
    }

    return {
      isValid: true,
      compact: value,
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
