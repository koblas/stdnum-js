import { checkIban, formatIban, mod97CheckDigits } from './iban';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('util/iban', () => {
  it.each([
    ['00120345030000067890ES', '07'], // example in Spanish banking standard 56
    ['539007547034BE', '68'],
    ['000579258940BE', '02'],
    ['000044295149BE', '97'],
    ['000128097893BE', '98'],
    ['WEST12345698765432GB', '82'],
  ])('mod97CheckDigits:%s', (value, check) => {
    expect(mod97CheckDigits(value)).toEqual(check);
  });

  it('formats in groups of four', () => {
    expect(formatIban('BE68-5390 0754.7034')).toEqual('BE68 5390 0754 7034');
    expect(formatIban('')).toEqual('');
  });

  it('accepts a valid number', () => {
    expect(checkIban('BE68539007547034', 'BE', 16)).toBeNull();
  });

  it.each([
    ['BE6853900754703', InvalidLength],
    ['BE6853900754703A', InvalidFormat], // letter in the account number
    ['1E68539007547034', InvalidFormat], // digit in the country
    ['NL68539007547034', InvalidComponent], // other country
    ['BE67539007547034', InvalidChecksum],
    ['BE99000579258940', InvalidChecksum], // 99 instead of 02
    ['BE00000044295149', InvalidChecksum], // 00 instead of 97
    ['BE01000128097893', InvalidChecksum], // 01 instead of 98
  ])('rejects %s', (value, error) => {
    expect(checkIban(value, 'BE', 16)).toBeInstanceOf(error);
  });
});
