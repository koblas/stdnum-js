import { validate, format } from './wkn';
import { InvalidFormat, InvalidLength } from '../exceptions';

describe('de/wkn', () => {
  it.each([['a0b1c2', 'A0B1C2']])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['A0B1C2', 'A0B1C2'],
    ['123456', '123456'],
    ['ABCDEF', 'ABCDEF'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['A0B1C', InvalidLength], // too short
    ['A0B1C23', InvalidLength], // too long
    ['AOB1C2', InvalidFormat], // letter O
    ['AIB1C2', InvalidFormat], // letter I
    ['A0B1C-', InvalidFormat], // minus sign
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
