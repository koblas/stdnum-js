/**
 * PwNr (Personalausweisnummer, German personal identity card number).
 *
 * The identity card of the Federal Republic of Germany is an official document
 * that proves the identity of German nationals. In principle, the identity card
 * authority responsible for the main residence issues it when the citizen asks
 * for it.
 *
 * Check digit:
 *
 * Every check digit is calculated the same way. A digit counts as its own
 * value. A letter counts as A = 10, B = 11 and so on up to Z = 35. Multiply
 * the characters, from left to right, by the weights 7, 3, 1, then 7, 3, 1
 * again, until the last character. Add the products. Divide the sum by 10 and
 * take the remainder. The remainder is the check digit.
 *
 * A number with 10 or 11 characters has one check digit. It is the 10th
 * character and covers the first 9 characters. An 11th character is not
 * checked.
 *
 * A number with 26 characters has four check digits. The nationality letter
 * can be written as the 11th character. It is then moved to the 25th place
 * before the check, which gives this layout:
 *
 * - The 10th character covers characters 1 to 9 (the card number).
 * - The 17th character covers characters 11 to 16 (the date of birth).
 * - The 24th character covers characters 18 to 23 (the date of expiry).
 * - The 26th character covers characters 1 to 24, with the three check digits
 *   among them. The 25th character, the nationality letter, is left out.
 *
 * History:
 *
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2023-04-15, 1.4.15 (ecc893b): Accept the short form: the card number and
 *   its check digit alone.
 * - 2023-04-11, 1.4.13 (f729c32): Added.
 *
 * Source
 *   https://de.wikipedia.org/wiki/Personalausweis_(Deutschland)
 *   http://www.pruefziffernberechnung.de/P/Personalausweis-DE.shtml
 *   https://learn.microsoft.com/en-us/microsoft-365/compliance/sit-defn-germany-identity-card-number?view=o365-worldwide
 *   http://www.pruefziffernberechnung.de/Begleitdokumente/BKZ.shtml
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, isValidDateCompactYYMMDD, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

const oldRegex = /^([0-9CFGHJKLMNPRTVWXYZ]{9})([0-9])[A-Z]?$/;

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -./,');

  if (err) {
    return [value, err];
  }

  // Old format IDs had the national code at position 11 new format has them at 24
  if (value.length >= 25 && /[A-Z]/.test(value[10])) {
    const [p1, p2, p3, p4] = strings.splitAt(value, 10, 11, 25);

    return [p1 + p3 + p2 + p4, err];
  }

  return [value, err];
}

export function validateIssue(value: string): ValidateReturn {
  const match = value.match(oldRegex);
  if (!match) {
    return { isValid: false, error: new exceptions.InvalidFormat() };
  }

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

  return {
    isValid: true,
    compact: value,
    isIndividual: true,
    isCompany: false,
  };
}

export function validateNew(value: string): ValidateReturn {
  if (
    !/^[0-9CFGHJKLMNPRTVWXYZ][0-9CFGHJKLMNPRTVWXYZ]+[A-Z][0-9]$/.test(value)
  ) {
    return { isValid: false, error: new exceptions.InvalidFormat() };
  }

  const [
    issue,
    issueCheck,
    birth,
    birthCheck,
    expiry,
    expiryCheck,
    nationality,
    checksum,
  ] = strings.splitAt(value, 9, 10, 16, 17, 23, 24, 25);

  if (!isValidDateCompactYYMMDD(birth, true)) {
    return {
      isValid: false,
      error: new exceptions.InvalidComponent('birthdate'),
    };
  }
  if (!isValidDateCompactYYMMDD(expiry)) {
    return {
      isValid: false,
      error: new exceptions.InvalidComponent('expiry'),
    };
  }
  if (!/^[A-Z]$/.test(nationality)) {
    return {
      isValid: false,
      error: new exceptions.InvalidComponent('nationality'),
    };
  }

  // The hope is that the issue information grows better
  // checks over time and should be a shared function
  const res = validateIssue(issue + issueCheck);
  if (res.isValid === false) {
    return res;
  }

  const birthSum = weightedSum(birth, {
    weights: [7, 3, 1],
    modulus: 10,
  });
  const expirySum = weightedSum(expiry, {
    weights: [7, 3, 1],
    modulus: 10,
  });
  if (String(birthSum) !== birthCheck) {
    return {
      isValid: false,
      error: new exceptions.InvalidChecksum('birth.checksum'),
    };
  }

  if (String(expirySum) !== expiryCheck) {
    return {
      isValid: false,
      error: new exceptions.InvalidChecksum('expiry.checksum'),
    };
  }

  const sum = weightedSum(value.substring(0, 24), {
    weights: [7, 3, 1],
    modulus: 10,
  });
  if (String(sum) !== checksum) {
    return {
      isValid: false,
      error: new exceptions.InvalidChecksum('checksum'),
    };
  }

  return {
    isValid: true,
    compact: value,
    isIndividual: true,
    isCompany: false,
  };
}

const impl: Validator = {
  name: 'German Personalausweisnummer',
  localName: 'Personalausweisnummer',
  abbreviation: 'PwNr',
  examples: [
    'T22000129364081252010315D4',
    '122000129764081251710319D8',
    '2406055684',
  ],
  formats: ['cccccccccn nnnnnnn nnnnnnn a n', 'cccccccccn', 'cccccccccn a'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 10, 17, 24, 25).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length === 26) {
      return validateNew(value);
    } else if (value.length === 10 || value.length === 11) {
      return validateIssue(value);
    } else {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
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
