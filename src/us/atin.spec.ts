import { validate, format } from './atin';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('us/atin', () => {
  it.each([['912933456', '912-93-3456']])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['912-93-3456', '912933456'],
    ['9129 33456', '912933456'],
    ['900930000', '900930000'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['91293345', InvalidLength], // too short
    ['9129334567', InvalidLength], // too long
    ['91293345A', InvalidFormat], // letter
    ['812933456', InvalidComponent], // doesn't start with 9
    ['912923456', InvalidComponent], // ITIN
    ['912943456', InvalidComponent], // ITIN
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
