import { validate, format } from './iban';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('es/iban', () => {
  it.each([['ES7712341234161234567890', 'ES77 1234 1234 1612 3456 7890']])(
    'format:%s',
    (value, formatted) => {
      expect(format(value)).toEqual(formatted);
    },
  );

  it.each([
    ['ES77 1234-1234-16 1234567890', 'ES7712341234161234567890'],
    ['ES07 0012 0345 0300 0006 7890', 'ES0700120345030000067890'], // example in banking standard 56
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['ES771234123416123456789', InvalidLength], // too short
    ['ES77123412341612345678X0', InvalidFormat], // letter
    ['PT7712341234161234567890', InvalidComponent], // other country
    ['ES1212341234161234567890', InvalidChecksum], // wrong check digits
    ['ES1512341234171234567890', InvalidChecksum], // wrong national check digits
    ['ES9912341234183698004907', InvalidChecksum], // 99 instead of 02
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
