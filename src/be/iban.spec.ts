import { validate, format } from './iban';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('be/iban', () => {
  it.each([['BE68539007547034', 'BE68 5390 0754 7034']])(
    'format:%s',
    (value, formatted) => {
      expect(format(value)).toEqual(formatted);
    },
  );

  it.each([
    ['BE68 5390-0754-7034', 'BE68539007547034'],
    ['be68539007547034', 'BE68539007547034'],
    ['BE54000123461697', 'BE54000123461697'], // national check digits 97
    ['BE73138123456760', 'BE73138123456760'], // bank code that is not assigned
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['BE6853900754703', InvalidLength], // too short
    ['BE6853900754703A', InvalidFormat], // letter
    ['NL68539007547034', InvalidComponent], // other country
    ['BE67539007547034', InvalidChecksum], // wrong check digits
    ['BE41539007547035', InvalidChecksum], // wrong national check digits
    ['BE54000123461600', InvalidChecksum], // 00 instead of 97
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
