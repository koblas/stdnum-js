import { validate, format } from './iban';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('me/iban', () => {
  it.each([['ME25505000012345678951', 'ME25 5050 0001 2345 6789 51']])(
    'format:%s',
    (value, formatted) => {
      expect(format(value)).toEqual(formatted);
    },
  );

  it.each([
    ['ME 2550 5000 0123 4567 8951', 'ME25505000012345678951'],
    ['ME25510000000000004502', 'ME25510000000000004502'], // national check digits 02
    ['ME25510000000000007897', 'ME25510000000000007897'], // national check digits 97
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['ME2550500001234567895', InvalidLength], // too short
    ['ME2550500001234567895A', InvalidFormat], // letter
    ['RS25505000012345678951', InvalidComponent], // other country
    ['ME26505000012345678951', InvalidChecksum], // wrong check digits
    ['ME95505000012345678952', InvalidChecksum], // wrong national check digits
    ['ME25510000000000004599', InvalidChecksum], // 99 instead of 02
    ['ME25510000000000007800', InvalidChecksum], // 00 instead of 97
    ['ME25510000000000001301', InvalidChecksum], // 01 instead of 98
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
