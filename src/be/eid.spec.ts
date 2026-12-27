import { validate, format } from './eid';
import { InvalidChecksum, InvalidFormat, InvalidLength } from '../exceptions';

describe('be/eid', () => {
  it('format:591234567829', () => {
    expect(format('591234567829')).toEqual('591-2345678-29');
  });

  it.each([
    ['591-2345678-29', '591234567829'],
    ['591234002397', '591234002397'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['59123456782', InvalidLength], // too short
    ['59123456782A', InvalidFormat], // letter
    ['000000000000', InvalidFormat], // all zeros
    ['591234567820', InvalidChecksum], // wrong check digits
    ['591234002300', InvalidChecksum], // remainder 0 written as 00
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
