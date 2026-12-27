import { validate, format } from './in_';
import { InvalidChecksum, InvalidFormat, InvalidLength } from '../exceptions';

describe('jp/in_', () => {
  it('format:123456789018', () => {
    expect(format('123456789018')).toEqual('1234 5678 9018');
  });

  it.each([
    ['1234 5678 9018', '123456789018'],
    ['123456000090', '123456000090'],
    ['123456000040', '123456000040'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['12345678901', InvalidLength], // too short
    ['12345678901X', InvalidFormat], // letter
    ['123456789019', InvalidChecksum], // wrong check digit
    ['123456000091', InvalidChecksum], // remainder 0 needs check digit 0
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
