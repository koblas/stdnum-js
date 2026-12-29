import { validate, format } from './tin';
import { InvalidFormat, InvalidLength } from '../exceptions';

describe('kw/tin', () => {
  it('format:123 456', () => {
    expect(format('123 456')).toEqual('123456');
  });

  // Made up
  it.each([
    ['123456', '123456'],
    ['000420', '000420'],
    ['١٢٣٤٥٦', '123456'], // Arabic-Indic digits
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['12345', InvalidLength], // too short
    ['1234567', InvalidLength], // too long
    ['200010100001', InvalidLength], // civil number of a person
    ['12345A', InvalidFormat], // letter
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
