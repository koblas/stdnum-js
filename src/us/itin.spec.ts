import { validate, format } from './itin';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('us/itin', () => {
  it.each([['912903456', '912-90-3456']])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['912-90-3456', '912903456'],
    ['9129 03456', '912903456'],
    ['900500000', '900500000'],
    ['999650000', '999650000'],
    ['900700000', '900700000'],
    ['900880000', '900880000'],
    ['900920000', '900920000'],
    ['900940000', '900940000'],
    ['900990000', '900990000'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['91290345', InvalidLength], // too short
    ['9129034567', InvalidLength], // too long
    ['91290345A', InvalidFormat], // letter
    ['123-45-6789', InvalidComponent], // doesn't start with 9
    ['812903456', InvalidComponent], // doesn't start with 9
    ['900490000', InvalidComponent], // below 50
    ['900660000', InvalidComponent], // between 65 and 70
    ['900690000', InvalidComponent], // between 65 and 70
    ['900890000', InvalidComponent], // not used for ITINs
    ['912-93-4567', InvalidComponent], // ATIN
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
