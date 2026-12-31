/**
 * NCF (Números de Comprobante Fiscal, Dominican Republic receipt number).
 *
 * The NCF is used to number invoices and other documents for tax filing. The
 * e-CF (Comprobante Fiscal Electrónico) is used together with a digital
 * certificate for the same purpose. The number has 19, 11 or 13 (e-CF)
 * characters.
 *
 * The 19 character number starts with a letter (A or P) that shows that the number
 * was assigned by the taxpayer or the DGII. Then come a 2-digit business unit
 * number, a 3-digit location number, a 3-digit mechanism identifier, a 2-digit
 * document type and an 8-digit serial number.
 *
 * The 11 character number always starts with a B, followed by a 2-digit
 * document type and an 8-digit serial number.
 *
 * The 13 character e-CF starts with an E, followed by a 2-digit document type
 * and a 10-digit serial number.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#217): Accept 19-digit NCFs starting with A or P.
 * - 2023-07-04, 1.6.9 (bbb35fb): Accept document types 46 and 47.
 * - 2020-12-04, 0.0.9 (a3561de): Added.
 *
 * Source
 *    https://www.dgii.gov.do/
 *    https://dgii.gov.do/workshopProveedoresTI-eCE/Documents/Norma05-19.pdf
 *    https://dgii.gov.do/cicloContribuyente/facturacion/comprobantesFiscales/Paginas/tiposComprobantes.aspx
 *
 * VAT ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

const ncfTypes = [
  '01', // invoices for fiscal declaration (or tax reporting)
  '02', // invoices for final consumer
  '03', // debit note
  '04', // credit note (refunds)
  '11', // informal supplier invoices (purchases)
  '12', // single income invoices
  '13', // minor expenses invoices (purchases)
  '14', // invoices for special customers (tourists, free zones)
  '15', // invoices for the government
  '16', // invoices for export
  '17', // invoices for payments abroad
];

const ecfTypes = [
  '31', // invoices for fiscal declaration (or tax reporting)
  '32', // invoices for final consumer
  '33', // debit note
  '34', // credit note (refunds)
  '41', // supplier invoices (purchases)
  '43', // minor expenses invoices (purchases)
  '44', // invoices for special customers (tourists, free zones)
  '45', // invoices for the government
  '46', // invoices for exports
  '47', // invoices for foreign payments
];

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'Dominican Republic Receipt Number',
  localName: 'Números de Comprobante Fiscal',
  abbreviation: 'NCF',
  examples: ['E310000000005', 'B0100000005', 'A020010210100000005'],
  formats: ['annnnnnnnnnnn', 'annnnnnnnnn', 'annnnnnnnnnnnnnnnnn'],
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
    if (value.length === 13) {
      if (!value.startsWith('E')) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
      if (!strings.isdigits(value.slice(1))) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
      if (!ecfTypes.includes(value.slice(1, 3))) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
    } else if (value.length === 11) {
      if (!value.startsWith('B')) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
      if (!strings.isdigits(value.slice(1))) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
      if (!ncfTypes.includes(value.slice(1, 3))) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
    } else if (value.length === 19) {
      if (value[0] !== 'A' && value[0] !== 'P') {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
      if (!strings.isdigits(value.slice(1))) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
      if (!ncfTypes.includes(value.slice(9, 11))) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
    } else {
      return { isValid: false, error: new exceptions.InvalidLength() };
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
