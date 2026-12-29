import { validate, format } from './tin';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('ae/tin', () => {
  it('format:1002 664 637', () => {
    expect(format('1002 664 637')).toEqual('1002664637');
  });

  // The first ten digits of the VAT numbers in vat.spec.ts
  it.each([
    ['1002664637', '1002664637'], // Standard Chartered
    ['1000231298', '1000231298'], // Etisalat
    ['1002827648', '1002827648'], // Mashreq
    ['100-282-7648', '1002827648'],
    ['١٠٠٢٦٦٤٦٣٧', '1002664637'], // Arabic-Indic digits
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it('accepts the check digit 0', () => {
    // Made up
    expect(validate('1000000800').isValid).toEqual(true);
  });

  it.each([
    ['100266463', InvalidLength], // too short
    ['100266463700003', InvalidLength], // the whole VAT number
    ['100266463A', InvalidFormat], // letter
    ['3002664637', InvalidComponent], // doesn't start with 1
    ['1002664638', InvalidChecksum], // wrong check digit
    ['1002664367', InvalidChecksum], // two digits swapped
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
