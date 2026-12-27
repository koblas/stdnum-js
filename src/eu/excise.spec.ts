import { validate, format } from './excise';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('eu/excise', () => {
  it('format:LU 00000987ABC', () => {
    expect(format('LU 00000987ABC')).toEqual('LU00000987ABC');
  });

  it.each([
    ['LU 00000987ABC', 'LU00000987ABC'],
    ['FR012907E0820', 'FR012907E0820'],
    ['FR100000A0001', 'FR100000A0001'],
    ['EL00000000001', 'EL00000000001'],
    ['XI00000000001', 'XI00000000001'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['LU987ABC', InvalidLength], // too short
    ['LU000000987ABC', InvalidLength], // too long
    ['LU0000098-ABC', InvalidFormat], // hyphen
    ['XX00000987ABC', InvalidComponent], // unknown country
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
