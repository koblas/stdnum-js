import { validate, format } from './upi';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('gen/upi', () => {
  it('format:qzk12rnsp6p6', () => {
    expect(format('qzk12rnsp6p6')).toEqual('QZK12RNSP6P6');
  });

  it.each([
    ['QZK12RNSP6P6', 'QZK12RNSP6P6'],
    ['QZDXL66WTF3C', 'QZDXL66WTF3C'],
    ['QZNX2JD91QCG', 'QZNX2JD91QCG'],
    ['QZVLFS6FH9VZ', 'QZVLFS6FH9VZ'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['QZK12RNSP6P', InvalidLength], // too short
    ['QZA12RNSP6P6', InvalidFormat], // vowel
    ['XZK12RNSP6P6', InvalidComponent], // wrong prefix
    ['QZK12RNSP6P7', InvalidChecksum], // wrong check character
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
