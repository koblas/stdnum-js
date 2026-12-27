import { validate, format } from './banknote';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('eu/banknote', () => {
  it.each([['P12345678901', 'P12345678901']])(
    'format:%s',
    (value, formatted) => {
      expect(format(value)).toEqual(formatted);
    },
  );

  it.each([
    ['P 1234 5678 901', 'P12345678901'],
    ['pa1234567898', 'PA1234567898'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['P1234567890', InvalidLength], // too short
    ['1P2345678901', InvalidFormat], // starts with a digit
    ['PAB234567898', InvalidFormat], // three letters
    ['A12345678901', InvalidComponent], // letter not in use
    ['P12345678902', InvalidChecksum], // wrong check digit
    ['PB1234567898', InvalidChecksum], // other second letter
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
