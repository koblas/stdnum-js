import { validate, format } from './ninea';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('sn/ninea', () => {
  // All numbers here are made up
  it('format:12345672G2', () => {
    expect(format('12345672G2')).toEqual('1234567 2G2');
  });

  it.each([
    ['123 4567', '1234567'],
    ['1234567-2G2', '12345672G2'],
    ['1,234,567 2G3', '12345672G3'],
    ['50005000A0', '50005000A0'],
    ['987,654,326 1V1', '9876543261V1'],
    ['1234567 2 G 3', '12345672G3'],
    ['001234567', '001234567'],
    ['1234567842V1', '1234567842V1'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['12345', InvalidLength], // too short
    ['VV34567', InvalidFormat], // letters
    ['12345673G2', InvalidComponent], // tax status
    ['12345672I2', InvalidComponent], // tax centre
    ['12345672GA', InvalidComponent], // legal form
    ['1234568', InvalidChecksum], // wrong check digit
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
