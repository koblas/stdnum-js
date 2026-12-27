import { validate, format } from './associationid';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('fi/associationid', () => {
  it.each([
    ['123123', '123.123'],
    ['12123', '12.123'],
    ['1234', '1.234'],
    ['123', '123'],
    ['1', '1'],
  ])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['123.123', '123123'],
    ['1123', '1123'],
    ['123', '123'],
    ['1', '1'],
    ['2', '2'],
    ['99', '99'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['123123123', InvalidLength], // too long
    ['1234567', InvalidLength], // one digit too long
    ['', InvalidLength], // empty
    ['12df', InvalidFormat], // letters
    ['0', InvalidComponent], // numbers start at 1
    ['000.000', InvalidComponent], // only zeros
  ])('rejects "%s"', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
