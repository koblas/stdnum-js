import { validate, format } from './eic';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('eu/eic', () => {
  it.each([['10x168y4e6h0041z', '10X168Y4E6H0041Z']])(
    'format:%s',
    (value, formatted) => {
      expect(format(value)).toEqual(formatted);
    },
  );

  it.each([
    ['10X168Y4E6H0041Z', '10X168Y4E6H0041Z'],
    ['10X---ENTSOE---L', '10X---ENTSOE---L'],
    ['11Y123456789012T', '11Y123456789012T'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it('marks only parties as companies', () => {
    const party = validate('10X168Y4E6H0041Z');
    const area = validate('11Y123456789012T');

    expect(party.isValid && party.isCompany).toBe(true);
    expect(area.isValid && area.isCompany).toBe(false);
  });

  it.each([
    ['10X168Y4E6H0041', InvalidLength], // too short
    ['10X168Y4E6H0041ZZ', InvalidLength], // too long
    ['10X168Y4E6H+041Z', InvalidFormat], // plus sign
    ['23X--130302DLGW-', InvalidFormat], // minus sign as check character
    ['22BWATTPLUS----S', InvalidComponent], // unknown kind of object
    ['10X168Y4E6H0041Y', InvalidChecksum], // wrong check character
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
