/**
 * CLABE (Clave Bancaria Estandarizada, Mexican standardized bank code).
 *
 * The CLABE (Clave Bancaria Estandarizada, Spanish for "standardized banking
 * cipher" or "standardized bank code") is a banking standard for numbering
 * bank accounts in Mexico. Since June 1, 2004, this standard has been required
 * for sending and receiving domestic electronic funds transfers between banks.
 *
 * History:
 *
 * - 2026-12-26, 1.17.6 (#287): Accept the banks and wallets that joined since
 *   2017.
 * - 2020-08-28, 0.0.2 or earlier (8e185d3): Added.
 *
 * Sources:
 *   https://www.banxico.org.mx/cep-scl/listaInstituciones.do (institutions)
 *   http://m.sat.gob.mx/contabilidadelectronica/Paginas/documentos/bancos_nacionales.pdf
 *
 * BANK
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';
import { banksMap, cities } from './banks';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, '- ');
}

const impl: Validator = {
  name: 'Mexican Standardized Bank Code',
  localName: 'Clave Bancaria Estandarizada',
  abbreviation: 'CLABE',
  examples: ['002010077777777771'],
  formats: ['nnnnnnnnnnnnnnnnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value.toLocaleUpperCase();
  },

  format(input: string): string {
    const [value] = clean(input);

    return value;
  },

  /**
   * Check if the number is a valid CLABE.
   * This checks the length, formatting and other contraints. It does not check
   * for control letter.
   */
  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 18) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [bankCode, cityCode, account, checksum] = strings.splitAt(
      value,
      3,
      6,
      17,
    );

    if (banksMap[parseInt(bankCode, 10)] === undefined) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (cities[parseInt(cityCode, 10)] === undefined) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!strings.isdigits(account)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const sum =
      (10 -
        weightedSum(value.slice(0, 17), {
          weights: [3, 7, 1],
          modulus: 10,
        })) %
      10;

    if (checksum !== String(sum)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    // const add = (sum, digit, i) => sum + (parseInt(digit, 10) * [3, 7, 1][i % 3]) % 10;
    // const compute = () => (10 - (clabeNum17.split('').slice(0, 17).reduce(add, 0) % 10)) % 10;
    // return /^[0-9]{17,18}$/.test(clabeNum17) ? compute() : null;

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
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
