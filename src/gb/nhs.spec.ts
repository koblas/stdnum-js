import { validate, format } from './nhs';
import { InvalidChecksum, InvalidFormat, InvalidLength } from '../exceptions';

describe('gb/nhs', () => {
  it.each([['9991234004', '999 123 4004']])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['999-123-4004', '9991234004'],
    ['999 123 4020', '9991234020'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['999123400', InvalidLength], // too short
    ['99912340041', InvalidLength], // too long
    ['999123400A', InvalidFormat], // letter
    ['9991234005', InvalidChecksum], // wrong check digit
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
