import { validate, format } from './sedol';
import { InvalidChecksum, InvalidFormat, InvalidLength } from '../exceptions';

describe('gb/sedol', () => {
  it.each([['b1f3m59', 'B1F3M59']])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['B1F3M59', 'B1F3M59'],
    ['B123456', 'B123456'],
    ['1234563', '1234563'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['B12345', InvalidLength], // too short
    ['B1234567', InvalidLength], // too long
    ['BA23456', InvalidFormat], // vowel
    ['1B23456', InvalidFormat], // digit first, but not only digits
    ['B12345B', InvalidFormat], // letter as check digit
    ['B123455', InvalidChecksum], // wrong check digit
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
