import { validate, format } from './veronumero';
import { InvalidFormat, InvalidLength } from '../exceptions';

describe('fi/veronumero', () => {
  it.each([['1234 5678 9123', '123456789123']])(
    'format:%s',
    (value, formatted) => {
      expect(format(value)).toEqual(formatted);
    },
  );

  it.each([
    ['123456789123', '123456789123'],
    [' 1234 5678 9123 ', '123456789123'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['123456789', InvalidLength], // too short
    ['12345678912', InvalidLength], // one digit short
    ['1234567891234', InvalidLength], // too long
    ['', InvalidLength], // empty
    ['12345678912A', InvalidFormat], // letter
  ])('rejects "%s"', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
