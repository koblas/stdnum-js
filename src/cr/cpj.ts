/**
 * CPJ (Cédula de Persona Jurídica, Costa Rica tax number).
 *
 * The Cédula de Persona Jurídica (CPJ) identifies a legal entity for tax
 * purposes.
 *
 * This number has 10 digits. The first digit gives the class of juridical
 * person. The next 3 digits are a sequence number that identifies the type of
 * juridical person. The last 6 digits are a sequence number assigned by the
 * Registro Nacional de la República de Costa Rica.
 *
 * Source
 *   https://www.hacienda.go.cr/consultapagos/ayuda_cedulas.htm
 *   https://web.archive.org/web/20151017142615/http://www.procomer.com/downloads/quiero/guia_solicitud_vuce.pdf (page 11)
 *   https://web.archive.org/web/20160117185005/http://www.registronacional.go.cr/personas_juridicas/documentos/Consultas/Listado%20de%20Clases%20y%20Tipos%20Cedulas%20Juridicas.pdf
 *   https://www.hacienda.go.cr/ATV/frmConsultaSituTributaria.aspx
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

const classTypes: Record<string, string[]> = {
  '2': ['100', '200', '300', '400'],
  '3': [
    '002',
    '003',
    '004',
    '005',
    '006',
    '007',
    '008',
    '009',
    '010',
    '011',
    '012',
    '013',
    '014',
    '101',
    '102',
    '103',
    '104',
    '105',
    '106',
    '107',
    '108',
    '109',
    '110',
  ],
  '4': ['000'],
  '5': ['001'],
};

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Costa Rica Tax Number',
  localName: 'Cédula de Persona Jurídica',
  abbreviation: 'CPJ',
  examples: ['4000042138'],
  formats: ['n-nnn-nnnnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 1, 4).join('-');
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

    const items = classTypes[value[0]];
    if (!items) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!items.includes(value.slice(1, 4))) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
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
