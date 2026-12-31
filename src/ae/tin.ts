/**
 * TIN (رقم التعريف الضريبي, United Arab Emirates tax identification number).
 *
 * The Federal Tax Authority (FTA) gives this number to companies, and to people
 * who run a business, when they register for any tax. On the electronic invoice
 * network it is the address of the business.
 *
 * It has 10 digits. The first digit is 1, the number of the UAE among the Gulf
 * states. The next eight digits are a serial number, and the last one is a check
 * digit.
 *
 * The TIN is the first ten digits of every 15-digit tax registration number
 * (TRN) of the same business. The TRN for VAT is `ae/vat`. A company in a tax
 * group has its own TIN, which is not the start of the group's TRN.
 *
 * Check digit:
 *
 * The check digit is the last digit. Double the 1st, 3rd, 5th, 7th and 9th
 * digits. When a result has two digits, add them together. Add these results,
 * the other four digits and the check digit. The total must be a multiple of 10.
 *
 * History:
 *
 * - 2026-12-29, 1.19.0 (#339): Added.
 *
 * Sources
 *   https://docs.peppol.eu/edelivery/codelists/v9.8/Peppol%20Code%20Lists%20-%20Participant%20identifier%20schemes%20v9.8.json
 *     (scheme AE:TIN: the parts of the number and Luhn's check digit)
 *   https://docs.peppol.eu/poac/ae/pint-ae/trn-invoice/rule/ibr-148-ae/
 *     (10 digits, the first is 1)
 *   https://mof.gov.ae/wp-content/uploads/2026/10/UAE-Electronic-Invoicing-Guidelines_En.pdf
 *     (who gets the number, and that it is the start of the TRN)
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { luhnChecksumValidate } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'United Arab Emirates Tax Identification Number',
  localName: 'رقم التعريف الضريبي',
  abbreviation: 'TIN',
  examples: ['1002664637', '1000231298'],
  formats: ['nnnnnnnnnn'],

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
    if (value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value[0] !== '1') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!luhnChecksumValidate(value)) {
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
