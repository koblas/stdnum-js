import { validate, format } from './postnummer';
import { InvalidFormat, InvalidLength } from '../exceptions';

describe('se/postnummer', () => {
  it.each([
    ['11418', '114 18'],
    ['SE-114 18', '114 18'],
  ])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['114 18', '11418'],
    ['SE-11418', '11418'],
    ['se 981 00', '98100'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['1141', InvalidLength], // too short
    ['1145 18', InvalidLength], // too long
    ['1141A', InvalidFormat], // letter
    ['01418', InvalidFormat], // never starts with 0
    ['NO-11418', InvalidLength], // wrong country
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
