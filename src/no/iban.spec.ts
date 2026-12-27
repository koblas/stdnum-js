import { validate, format } from './iban';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('no/iban', () => {
  it.each([['NO9386011117947', 'NO93 8601 1117 947']])(
    'format:%s',
    (value, formatted) => {
      expect(format(value)).toEqual(formatted);
    },
  );

  it.each([
    ['NO93 8601 1117 947', 'NO9386011117947'],
    ['NO76 1234 4568 454', 'NO7612344568454'], // example in the Bits standard
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['NO938601111794', InvalidLength], // too short
    ['NO938601111794A', InvalidFormat], // letter
    ['DK9386011117947', InvalidComponent], // other country
    ['NO9286011117947', InvalidChecksum], // wrong check digits
    ['NO2386011117946', InvalidChecksum], // wrong national check digit
    ['NO9912344918889', InvalidChecksum], // 99 instead of 02
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
