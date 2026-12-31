/**
 * UEN (Singapore's Unique Entity Number).
 *
 * The Unique Entity Number (UEN) is an identifier of 9 or 10 characters. The
 * government of Singapore issues it to businesses that operate within
 * Singapore.
 *
 * There are three different formats:
 * * Business (ROB): 8 digits followed by a check letter.
 * * Local Company (ROC): 9 digits followed by a check letter. The 4 leftmost
 *   digits are the year of issue.
 * * Others: 10 characters. The first is the letter R, S or T. Next come 2
 *   digits, which are the last two digits of the year of issue. Then come two
 *   letters for the entity type, 4 digits and a check letter.
 *
 * python-stdnum does not know the entity types EC, FS, HC, PW and VC. They are
 * all used in the UEN register.
 *
 * History:
 *
 * - 2026-12-27, 1.17.8 (#298): Accept entity types EC, FS, HC, PW and VC.
 * - 2026-12-26, 1.17.7 (#294): Reject company numbers with a future year.
 * - 2020-12-29, 0.2.0 (801ae90): Added.
 *
 * Source
 *   https://data.gov.sg/collections/1/view (UEN register)
 *   https://www.acra.gov.sg/how-to-guides/setting-up-a-vcc/incorporating-a-new-vcc (VC)
 *   https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Singapore-TIN.pdf
 *   https://www.uen.gov.sg/ueninternet/faces/pages/admin/aboutUEN.jspx
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const OTHER_UEN_ENTITY_TYPES = [
  'CC',
  'CD',
  'CH',
  'CL',
  'CM',
  'CP',
  'CS',
  'CX',
  'DP',
  'EC',
  'FB',
  'FC',
  'FM',
  'FN',
  'FS',
  'GA',
  'GB',
  'GS',
  'HC',
  'HS',
  'LL',
  'LP',
  'MB',
  'MC',
  'MD',
  'MH',
  'MM',
  'MQ',
  'NB',
  'NR',
  'PA',
  'PB',
  'PF',
  'PW',
  'RF',
  'RP',
  'SM',
  'SS',
  'TC',
  'TU',
  'VC',
  'VH',
  'XL',
];

function validateLocal(value: string): ValidateReturn {
  const [front, check] = strings.splitAt(value, -1);
  if (!strings.isdigits(front)) {
    return { isValid: false, error: new exceptions.InvalidComponent() };
  }

  // The number starts with the year of issuance
  if (parseInt(front.slice(0, 4), 10) > new Date().getFullYear()) {
    return { isValid: false, error: new exceptions.InvalidComponent() };
  }

  const sum = weightedSum(front, {
    modulus: 11,
    weights: [10, 8, 6, 4, 9, 7, 5, 3, 1],
  });

  const digit = 'ZKCMDNERGWH'[sum];

  if (check !== digit) {
    return { isValid: false, error: new exceptions.InvalidChecksum() };
  }

  return {
    isValid: true,
    compact: value,
    isIndividual: false,
    isCompany: true,
  };
}

function validateBusiness(value: string): ValidateReturn {
  const [front, check] = strings.splitAt(value, -1);
  if (!strings.isdigits(front)) {
    return { isValid: false, error: new exceptions.InvalidComponent() };
  }

  const sum = weightedSum(front, {
    modulus: 11,
    weights: [10, 4, 9, 3, 8, 2, 7, 1],
  });

  const digit = 'XMKECAWLJDB'[sum];

  if (check !== digit) {
    return { isValid: false, error: new exceptions.InvalidChecksum() };
  }

  return {
    isValid: true,
    compact: value,
    isIndividual: false,
    isCompany: true,
  };
}

function validateOther(value: string): ValidateReturn {
  const [kind, year, etype, rest, check] = strings.splitAt(value, 1, 3, 5, -1);
  if (!['R', 'S', 'T'].includes(kind)) {
    return { isValid: false, error: new exceptions.InvalidComponent() };
  }
  if (!strings.isdigits(year)) {
    return { isValid: false, error: new exceptions.InvalidComponent() };
  }

  if (kind === 'T' && parseInt(year, 10) > new Date().getFullYear() % 100) {
    return { isValid: false, error: new exceptions.InvalidComponent() };
  }
  if (!OTHER_UEN_ENTITY_TYPES.includes(etype)) {
    return { isValid: false, error: new exceptions.InvalidComponent() };
  }
  if (!strings.isdigits(rest)) {
    return { isValid: false, error: new exceptions.InvalidComponent() };
  }
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWX0123456789';

  const digit =
    alphabet[
      (weightedSum(value.slice(0, 9), {
        weights: [4, 3, 5, 3, 10, 2, 2, 5, 7],
        modulus: 11,
        alphabet,
      }) +
        6) %
        11
    ];

  if (check !== digit) {
    return { isValid: false, error: new exceptions.InvalidChecksum() };
  }

  return {
    isValid: true,
    compact: value,
    isIndividual: false,
    isCompany: true,
  };
}

const impl: Validator = {
  name: 'Singapore Unique Entity Number',
  localName: 'Unique Entity Number',
  abbreviation: 'UEN',
  examples: ['T01FC6132D', '00192200M', '197401143C'],
  formats: ['cnnccnnnna', 'nnnnnnnna'],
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
    if (value.length !== 9 && value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (value.length === 9) {
      return validateBusiness(value);
    }
    if (strings.isdigits(value[0])) {
      return validateLocal(value);
    }

    return validateOther(value);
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
