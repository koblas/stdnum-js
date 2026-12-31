/**
 * Handelsregisternummer (German company register number).
 *
 * The number is the court that keeps the register, the kind of register and a
 * number of up to 6 digits. Some courts add one to three letters, such as the B
 * used in Berlin. The number is only unique together with the court. There is
 * no check digit. The registers are:
 *   HRA  sole traders and partnerships (OHG, KG)
 *   HRB  companies with limited liability (GmbH, UG, AG)
 *   GnR  cooperatives
 *   PR   professional partnerships
 *   VR   associations
 *   GsR  civil law partnerships (eGbR), since 1 January 2024
 *
 * The result is in upper case with the court first, so ß becomes SS. The word
 * "Amtsgericht" (or "AG") before the court is removed. Umlauts are kept as
 * written: "oe" can't be turned into "ö", because of names such as Coesfeld.
 *
 * The court isn't checked against a list. Registers have moved between courts
 * many times, and the old names are still found on documents. This differs from
 * python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://www.gesetze-im-internet.de/gesrv/anlage_1.html (GsR)
 *   https://www.xrepository.de/details/urn:xoev-de:xjustiz:codeliste:gds.gerichte
 *     (list of courts)
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, error] = strings.cleanUnicode(input, '');

  return [
    value
      .normalize('NFC')
      .replace(/ẞ/g, 'SS')
      .replace(/\s+/g, ' ')
      .replace(/ ?, ?/g, ', '),
    error,
  ];
}

const register = '(HRA|HRB|GNR|PR|VR|GSR) ?([1-9]\\d{0,5})';
const suffix = '([A-ZÖ]{1,3})';

// These short words start the name of a court, they aren't a suffix
const courtStart = '(?!(?:AG|BAD|HOF|ST|ULM)(?:[ .]|$))';

const courtLastRe = new RegExp(
  `^${register}(?: ?${courtStart}${suffix})?,? (\\D+)$`,
);
const courtFirstRe = new RegExp(`^(\\D+?),? ${register}(?: ?${suffix})?$`);

const courtRe = /^(?=.*\p{L}{3})\p{L}[\p{L}'. ,()/-]*$/u;
const notCourtRe =
  /(?:^|[ ,])(?:HRA|HRB|GNR|PR|VR|GSR|AMTSGERICHT|FR(?:Ü|UE?)HER)(?:[ ,]|$)/;

// The court, or null if this can't be one. A register that moved is written as
// "new court früher (formerly) old court".
function parseCourt(value: string): string | null {
  const courts = value
    .split(/ FR(?:Ü|UE?)HER /)
    .map(court => court.replace(/^(?:AMTSGERICHT|AG) /, ''));

  return courts.length <= 2 &&
    courts.every(court => courtRe.test(court) && !notCourtRe.test(court))
    ? courts.join(' FRÜHER ')
    : null;
}

// The compact form, or null if the format is wrong
function parse(value: string): string | null {
  const last = courtLastRe.exec(value);
  const first = last ? null : courtFirstRe.exec(value);

  let parts: string[];
  if (last) {
    parts = [last[4], last[1], last[2], last[3]];
  } else if (first) {
    parts = first.slice(1);
  } else {
    return null;
  }

  const court = parseCourt(parts[0]);

  return court && [court, ...parts.slice(1)].filter(Boolean).join(' ');
}

const impl: Validator = {
  name: 'German Company Register Number',
  localName: 'Handelsregisternummer',
  abbreviation: 'HRB',
  examples: ['AACHEN HRA 11223'],
  formats: ['aaaaaa aaa nnnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return parse(value) ?? value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return parse(value) ?? value;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }

    const compact = parse(value);
    if (!compact) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    // HRA also has sole traders, but the number doesn't tell them apart
    return {
      isValid: true,
      compact,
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
