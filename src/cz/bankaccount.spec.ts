import { validate, format } from './bankaccount';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
} from '../exceptions';

describe('cz/bankaccount', () => {
  it.each([['19-2000145399/0800', '000019-2000145399/0800']])(
    'format:%s',
    (value, formatted) => {
      expect(format(value)).toEqual(formatted);
    },
  );

  it.each([
    ['19-2000145399/0800', '000019-2000145399/0800'],
    ['000019-2000145399/0800', '000019-2000145399/0800'],
    ['123456702/0100', '000000-0123456702/0100'],
    ['19/6600', '000000-0000000019/6600'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['2000145399', InvalidFormat], // no bank code
    ['1/0100', InvalidFormat], // one digit
    ['19-20001453990/0800', InvalidFormat], // account too long
    ['1234567-2000145399/0800', InvalidFormat], // prefix too long
    ['19-2000145399/08005', InvalidFormat], // bank code too long
    ['19-200014539A/0800', InvalidFormat], // letter
    ['0000000000/0800', InvalidComponent], // only zeros
    ['0000000010/0800', InvalidComponent], // one digit other than 0
    ['18-2000145399/0800', InvalidChecksum], // wrong prefix
    ['19-2000145398/0800', InvalidChecksum], // wrong account
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
