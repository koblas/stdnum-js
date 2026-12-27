import { validate, format } from './brin';
import { InvalidFormat, InvalidLength } from '../exceptions';

describe('nl/brin', () => {
  it.each([
    ['05 KO', '05KO'],
    ['07nu-00', '07NU00'],
  ])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['05 KO', '05KO'],
    ['07NU 00', '07NU00'],
    ['05ko', '05KO'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['12KB1', InvalidLength], // location has one digit
    ['12KB001', InvalidLength], // too long
    ['12K', InvalidLength], // too short
    ['30AJ0A', InvalidFormat], // location has a letter
    ['KO05', InvalidFormat], // letters first
    ['0500', InvalidFormat], // no letters
    ['05K1', InvalidFormat], // digit in place of a letter
  ])('rejects "%s"', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
