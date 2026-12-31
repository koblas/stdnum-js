import { validate, format } from './ric';
import {
  InvalidLength,
  InvalidChecksum,
  InvalidComponent,
} from '../exceptions';

describe('cn/ric', () => {
  it('format:360426199101010071', () => {
    const result = format('360426199101010071');

    expect(result).toEqual('360426199101010071');
  });

  it('validate:360426199101010071', () => {
    const result = validate('360426199101010071');

    expect(result.isValid && result.compact).toEqual('360426199101010071');
  });

  it('validate:120103198806018241', () => {
    const result = validate('120103198806018241');

    expect(result.isValid && result.compact).toEqual('120103198806018241');
  });

  // Residence permits of people from Hong Kong, Macau and Taiwan
  test.each(['810000199001010019', '820000199001010010', '830000199001010012'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.isValid && result.compact).toEqual(value);
    },
  );

  // Valid check digit, but 99 is not a province
  it('validate:990426199101010079', () => {
    const result = validate('990426199101010079');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:12345678', () => {
    const result = validate('12345678');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:360426199101010072', () => {
    const result = validate('360426199101010072');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });
});
