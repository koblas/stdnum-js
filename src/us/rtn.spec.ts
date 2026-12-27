import { validate, format } from './rtn';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('us/rtn', () => {
  it.each([['123456780', '123456780']])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['1234 5678 0', '123456780'],
    ['001234561', '001234561'],
    ['321234568', '321234568'],
    ['721234566', '721234566'],
    ['801234567', '801234567'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['12345678', InvalidLength], // too short
    ['1234567800', InvalidLength], // too long
    ['12345678A', InvalidFormat], // letter
    ['131234567', InvalidComponent], // series 13 is reserved
    ['201234565', InvalidComponent], // series 20 is reserved
    ['331234561', InvalidComponent], // series 33 is reserved
    ['601234563', InvalidComponent], // series 60 is reserved
    ['731234569', InvalidComponent], // series 73 is reserved
    ['811234560', InvalidComponent], // series 81 is reserved
    ['123456781', InvalidChecksum], // wrong check digit
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
