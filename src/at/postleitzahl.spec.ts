import { validate, format } from './postleitzahl';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('at/postleitzahl', () => {
  it.each([['1010', '1010']])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['5090', '5090'],
    [' 1010 ', '1010'],
    ['9992', '9992'], // highest code in use
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['101', InvalidLength], // too short
    ['10100', InvalidLength], // too long
    ['ABCD', InvalidFormat], // letters
    ['0999', InvalidComponent], // no region 0
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
