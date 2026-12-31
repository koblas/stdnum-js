import { validate, format } from './rc';
import * as cz from '../cz/rc';
import {
  InvalidLength,
  InvalidChecksum,
  InvalidComponent,
} from '../exceptions';

// All numbers are made up
describe('sk/rc', () => {
  it('format:7103192745', () => {
    expect(format('7103192745')).toEqual('710319/2745');
  });

  test.each(['710319/2745', '991231/123', '805101/0011', '0451010010'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.isValid && result.compact).toEqual(value.replace('/', ''));
    },
  );

  it('validate:12345678', () => {
    expect(validate('12345678').error).toBeInstanceOf(InvalidLength);
  });

  it('validate:7103192746', () => {
    expect(validate('7103192746').error).toBeInstanceOf(InvalidChecksum);
  });

  // 20 and 70 are added to the month only in Czechia
  test.each(['0421010007', '0471010012'])('month:%s', value => {
    expect(cz.validate(value).isValid).toEqual(true);
    expect(validate(value).error).toBeInstanceOf(InvalidComponent);
  });

  // The first 9 digits leave a remainder of 10
  it('validate:8001010040', () => {
    expect(cz.validate('8001010040').isValid).toEqual(true);
    expect(validate('8001010040').error).toBeInstanceOf(InvalidChecksum);
  });
});
