import { validate, format } from './identiteitskaartnummer';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('nl/identiteitskaartnummer', () => {
  it('format:XR 1001R5 8', () => {
    expect(format('XR 1001R5 8')).toEqual('XR1001R58');
  });

  it.each([
    ['XR 1001R5 8', 'XR1001R58'],
    ['SPECI2014', 'SPECI2014'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['XR1001R', InvalidLength], // too short
    ['581001RXR', InvalidFormat], // digits first
    ['XR1001R5A', InvalidFormat], // letter at the end
    ['XR1O01R58', InvalidComponent], // letter O
    ['OR1001R58', InvalidComponent], // letter O
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
