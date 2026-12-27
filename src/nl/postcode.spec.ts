import { validate, format } from './postcode';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('nl/postcode', () => {
  it.each([
    ['2601DC', '2601 DC'],
    ['NL-2611ET', '2611 ET'],
  ])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['2601 DC', '2601DC'],
    ['nl-2611et', '2611ET'],
    ['1000 AP', '1000AP'], // lowest number in Europe
    ['0001 AA', '0001AA'], // Caribbean Netherlands
    ['0999 ZZ', '0999ZZ'],
    ['9999 SB', '9999SB'],
    ['1234 FY', '1234FY'], // letters allowed since 2005
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['2611 E', InvalidLength], // too short
    ['26112 ET', InvalidLength], // too long
    ['2611 E1', InvalidFormat], // digit in the letters
    ['26A1 ET', InvalidFormat], // letter in the digits
    ['0000 AA', InvalidComponent], // the range starts at 0001
    ['2611 SA', InvalidComponent], // never used
    ['2611 SD', InvalidComponent], // never used
    ['2611 SS', InvalidComponent], // never used
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
