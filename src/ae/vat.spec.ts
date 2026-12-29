import { validate, format } from './vat';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('ae/vat', () => {
  it('format:100-282-764-800-003', () => {
    expect(format('100-282-764-800-003')).toEqual('100282764800003');
  });

  // Published by the companies on their own websites
  it.each([
    ['100266463700003', '100266463700003'], // Standard Chartered
    ['100023129800003', '100023129800003'], // Etisalat
    ['100272500800003', '100272500800003'], // RAKBANK
    ['100035307600003', '100035307600003'], // Emirates Islamic
    ['100-282-764-800-003', '100282764800003'], // Mashreq
    ['١٠٠٢٦٦٤٦٣٧٠٠٠٠٣', '100266463700003'], // Arabic-Indic digits
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it('accepts the check digit 0', () => {
    // Made up
    expect(validate('100000080000003').isValid).toEqual(true);
  });

  it.each([
    ['1002664637', InvalidLength], // only the TIN
    ['1002664637000031', InvalidLength], // too long
    ['10026646370000A', InvalidFormat], // letter
    ['300266463700003', InvalidComponent], // doesn't start with 1
    ['100266463700001', InvalidComponent], // doesn't end with 03
    ['100266463700013', InvalidComponent], // doesn't end with 03
    ['100266463800003', InvalidChecksum], // wrong check digit
    ['100266436700003', InvalidChecksum], // two digits swapped
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
