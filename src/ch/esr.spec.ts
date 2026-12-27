import { validate, format } from './esr';
import { InvalidChecksum, InvalidFormat, InvalidLength } from '../exceptions';

describe('ch/esr', () => {
  it.each([
    ['210000000003139471430009017', '21 00000 00003 13947 14300 09017'],
    ['12 34565', '00 00000 00000 00000 00012 34565'],
  ])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['21 00000 00003 13947 14300 09017', '210000000003139471430009017'],
    ['12 34565', '1234565'],
    ['00 00000 00000 00000 00012 34565', '1234565'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['2100000000031394714300090168', InvalidLength], // too long
    ['21000000000313947143000TE45', InvalidFormat], // letters
    ['', InvalidFormat], // empty
    ['00 00000 00000 00000 00000 00000', InvalidFormat], // only zeros
    ['210000000003139471430009016', InvalidChecksum], // wrong check digit
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
