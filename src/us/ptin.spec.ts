import { validate, format } from './ptin';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('us/ptin', () => {
  it.each([['P-12345678', 'P12345678']])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['P-12345678', 'P12345678'],
    ['p12345678', 'P12345678'],
    ['P00000001', 'P00000001'],
    ['P99999998', 'P99999998'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['P1234567', InvalidLength], // too short
    ['P123456789', InvalidLength], // too long
    ['12345678', InvalidLength], // no letter
    ['123456789', InvalidFormat], // no letter
    ['S12345678', InvalidFormat], // wrong letter
    ['P1234567A', InvalidFormat], // letter at the end
    ['P00000000', InvalidComponent], // all zeros
    ['P99999999', InvalidComponent], // all nines
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
