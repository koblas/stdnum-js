/**
 * GSTIN (Goods and Services Tax identification number, Indian VAT number).
 *
 * The Goods and Services Tax identification number (GSTIN) is a unique
 * identifier of 15 characters. It is assigned to all business entities in India
 * registered under the Goods and Services Tax (GST) Act, 2017.
 *
 * Each GSTIN begins with a 2 digit state code. The next 10 characters are the
 * holder's PAN. Some tax deductors have their TAN (Tax Deduction and
 * Collection Account Number) there instead. A TAN has 4 letters, 5 digits and
 * 1 letter. The 13th character is a letter or digit that represents the number
 * of GSTIN registrations made in a state or union territory for the same PAN
 * or TAN. The last character is a check character, a letter or digit
 * calculated with the Luhn mod 36 algorithm.
 *
 * The 14th character is usually 'Z'. An online marketplace that collects tax
 * from its sellers has a 'C' there. A tax deductor, mostly a government office
 * that keeps back tax when it pays a supplier, has a 'D'. The GST portal's
 * script has this form, with a PAN or a TAN, as the pattern 'tdsid'. No
 * official source for the meaning of 'C' was found.
 *
 * Differs from python-stdnum, which only accepts 'Z' and a PAN. See
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * The check character is the 15th and last character. It is calculated from
 * the first 14 characters. Each character has a value. A digit counts as its
 * own value. A letter counts as 10 for A, 11 for B, 12 for C, and so on to 35
 * for Z.
 *
 * Count the positions from the left, starting at 1. The values in positions 1,
 * 3, 5, 7, 9, 11 and 13 are used as they are. Each value in positions 2, 4, 6,
 * 8, 10, 12 and 14 is doubled. Then divide each of the 14 results by 36. Add
 * the whole-number answer and the remainder of that division. For example, 46
 * divided by 36 is 1 with a remainder of 10, which gives 11.
 *
 * Add the 14 results. Divide the sum by 36 and take the remainder. Subtract
 * the remainder from 36. If that gives 36, use 0. The check character is the
 * digit or letter with this value.
 *
 * Examples:
 *
 * 27AAACZ9999Z1CN and 27ZZZZ99999Z1D7 are made up.
 *
 * History:
 *
 * - 2027-01-01: Accept the numbers of tax collectors, with 'C' as 14th
 *   character, and of tax deductors, with 'D'.
 * - 2026-12-26, 1.17.8 (#296): Accept state codes 38 (Ladakh) and 97 (Other
 *   Territory).
 * - 2023-09-28, 1.10.2 (3cd61f8): Set the English name to "Indian VAT Number".
 *   Set the local name to "Goods and Services Tax Identification Number".
 * - 2023-07-10, 1.9.8 (90932e9): Added.
 *
 * Source
 *   https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter3/rule10_v1.00.html
 *   https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter6/section25_v1.00.html
 *   https://static.gst.gov.in/uiassets/js/common/directives2.0.js
 *   https://bajajfinserv.in/insights/what-is-goods-and-service-tax-identification-number
 *   https://ddvat.gov.in/docs/List%20of%20State%20Code.pdf
 *   https://en.wikipedia.org/wiki/Goods_and_Services_Tax_(India)
 *   https://docs.cleartax.in/cleartax-docs/e-invoicing-api/e-invoicing-api-reference/resources-and-master/state-master
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { validate as panValidate } from './pan';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

// Characters 3-12 are a PAN or a TAN. Only the 5th of them differs in kind.
const validRe = /^[0-9]{2}[A-Z]{4}[0-9A-Z][0-9]{4}[A-Z][0-9A-Z]{3}$/;

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const STATE_CODES: Record<string, string> = {
  '01': 'Jammu and Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Orissa',
  '22': 'Chattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '25': 'Daman and Diu',
  '26': 'Dadar and Nagar Haveli',
  '27': 'Maharashtra',
  '28': 'Andhra Pradesh',
  '29': 'Karnataka',
  '30': 'Goa',
  '31': 'Lakshadweep',
  '32': 'Kerala',
  '33': 'Tamil Nadu',
  '34': 'Puducherry',
  '35': 'Anadaman and Nicobar Islands',
  '36': 'Telangana',
  '37': 'Andhra Pradesh (New)',
  '38': 'Ladakh',
  '97': 'Other Territory',
};

const VALID_STATE_CODES = Object.keys(STATE_CODES);

const impl: Validator = {
  name: 'Indian VAT Number',
  localName: 'Goods and Services Tax Identification Number',
  abbreviation: 'GSTIN',
  examples: [
    '27AAPFU0939F1ZV',
    '29AAGCB7383J1Z4',
    '27AAACZ9999Z1CN',
    '27ZZZZ99999Z1D7',
  ],
  formats: [
    'nnaaaaannnnacZc',
    'nnaaaaannnnacCc',
    'nnaaaaannnnacDc',
    'nnaaaannnnnacDc',
  ],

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
    if (value.length !== 15) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!validRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [state, panValue] = strings.splitAt(value, 2, 12);
    if (!VALID_STATE_CODES.includes(state)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (value[12] === '0' || !['Z', 'C', 'D'].includes(value[13])) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    const isTan = value[13] === 'D' && /^[A-Z]{4}[0-9]/.test(panValue);
    if (!isTan && !panValidate(panValue).isValid) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [first, check] = strings.splitAt(value, -1);

    const sum = first
      .split('')
      .map((char, index) => {
        const product = ALPHABET.indexOf(char) * (index % 2 !== 0 ? 2 : 1);

        return (
          Math.floor(product / ALPHABET.length) + (product % ALPHABET.length)
        );
      })
      .reduce((prev, current) => {
        return prev + current;
      });

    const checksum =
      (ALPHABET.length - (sum % ALPHABET.length)) % ALPHABET.length;
    if (ALPHABET[checksum] !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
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
