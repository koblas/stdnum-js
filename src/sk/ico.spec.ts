import { validate, format } from './ico';
import { InvalidChecksum, InvalidFormat, InvalidLength } from '../exceptions';

describe('sk/ico', () => {
  it('format:31 322 832', () => {
    expect(format('31 322 832')).toEqual('31322832');
  });

  it.each([
    ['31322832', '31322832'],
    ['31 322 832', '31322832'],
    ['00151742', '00151742'],
    ['00686930', '00686930'],
    ['00000060', '00000060'],
    ['00000001', '00000001'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['313228', InvalidLength], // too short
    ['3132283X', InvalidFormat], // letter
    ['31322833', InvalidChecksum], // wrong check digit
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
