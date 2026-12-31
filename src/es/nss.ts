/**
 * NSS (El número de Seguridad Social, Social Security Number).
 *
 * The NSS is the Spanish social security number of a person. It has 12
 * digits. The first 2 digits give the province. Then come 8 digits and 2 check
 * digits.
 *
 * Check digit:
 *
 * The last two digits are the check digits. Read the first 10 digits as one
 * number. If the 3rd digit is 0, leave that one 0 out first: 28 01234567 is
 * calculated as 28 1234567. Divide the number by 97 and take the remainder.
 * The remainder, written with two digits, is the check digits: 7 is written
 * 07.
 *
 * History:
 *
 * - 2026-12-31 (#362): Accept numbers from Ceuta and Melilla.
 * - 2026-12-26, 1.17.6 (#290): Leave out the leading 0 of the number in the
 *   checksum.
 * - 2023-06-25, 1.6.0 (f602fa7): Added.
 *
 * Sources:
 *   https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-436 (structure)
 *   https://www.seg-social.es/descarga/es/230584 (field 1220: provinces)
 *   https://www.ine.es/daco/daco42/codmun/cod_provincia.htm (province codes)
 *   https://intervia.com/doc/validar-numeros-de-la-seguridad-social/ (checksum)
 *   https://cis.ier.hit-u.ac.jp/English/society/conference1001/delgado-paper.pdf
 *   https://www.grupoalquerque.es/ferias/2012/archivos/digitos/codigo_seguridad_social.pdf
 *
 * TAX/PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

const PROVINCES = {
  ÁLAVA: '01',
  ALBACETE: '02',
  ALICANTE: '03',
  ALMERÍA: '04',
  ASTURIAS: '33',
  ÁVILA: '05',
  BADAJOZ: '06',
  BALEARES: '07',
  BARCELONA: '08',
  BURGOS: '09',
  CÁCERES: '10',
  CÁDIZ: '11',
  CANTABRIA: '39',
  CASTELLÓN: '12',
  CEUTA: '51',
  'CIUDAD REAL': '13',
  CÓRDOBA: '14',
  CORUÑA: '15',
  CUENCA: '16',
  GERONA: '17',
  GRANADA: '18',
  GUADALAJARA: '19',
  GUIPÚZCOA: '20',
  HUELVA: '21',
  HUESCA: '22',
  JAÉN: '23',
  LEÓN: '24',
  LÉRIDA: '25',
  LUGO: '27',
  MADRID: '28',
  MÁLAGA: '29',
  MELILLA: '52',
  MURCIA: '30',
  NAVARRA: '31',
  ORENSE: '32',
  PALENCIA: '34',
  'PALMAS (LAS)': '35',
  PONTEVEDRA: '36',
  'RIOJA (LA)': '26',
  SALAMANCA: '37',
  'SANTA CRUZ DE TENERIFE': '38',
  SEGOVIA: '40',
  SEVILLA: '41',
  SORIA: '42',
  TARRAGONA: '43',
  TERUEL: '44',
  TOLEDO: '45',
  VALENCIA: '46',
  VALLADOLID: '47',
  VIZCAYA: '48',
  ZAMORA: '49',
  ZARAGOZA: '50',
  'OTROS TERRITORIOS': '53',
  EXTRANJERO: '66',
};
const VALID_PROVINCES = Object.values(PROVINCES);

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -/');
}

const impl: Validator = {
  name: 'Spanish Social Security Number',
  localName: 'Número de Seguridad Social',
  abbreviation: 'NSS',
  examples: ['281234567840'],
  formats: ['nn-nnnnnnnnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 2).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [province, body, check] = strings.splitAt(value, 2, 10);
    if (!VALID_PROVINCES.includes(province)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const front = province + body.replace(/^0/, '');
    if (parseInt(front, 10) % 97 !== parseInt(check, 10)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
