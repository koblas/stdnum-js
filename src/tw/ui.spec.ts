import { validate, format } from './ui';
import {
  InvalidLength,
  InvalidComponent,
  InvalidChecksum,
} from '../exceptions';

describe('tw/ui', () => {
  it('format:00501-50 3', () => {
    const result = format('00501-50 3');

    expect(result).toEqual('00501503');
  });

  it('validate:AB00501503', () => {
    const result = validate('AB00501503');

    expect(result.isValid && result.compact).toEqual('AB00501503');
  });

  it('validate:AD00501509', () => {
    const result = validate('AD00501509');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  it('validate:12345', () => {
    const result = validate('12345');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:A700501503', () => {
    const result = validate('A700501503');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  // additional tests
  test.each(['A200501503', 'A800501509', 'CC00151113'])('not-valid:', value => {
    const result = validate(value);
    expect(result.isValid).toEqual(false);
  });

  // The format used since January 2, 2021. A800000014 is from
  // https://github.com/doggy8088/taiwan-id-validator2, the others are made up
  test.each(['A800000014', 'F900000011', 'Z812345672'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.isValid && result.compact).toEqual(value);
    },
  );

  it('validate:A800000015', () => {
    const result = validate('A800000015');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  test.each(['AB12345677', 'CC00151114', 'AB00501503'])('valid:', value => {
    const result = validate(value);
    expect(result.isValid).toEqual(true);
  });
});
