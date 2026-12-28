import { validate, format } from './tin';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('ng/tin', () => {
  it('format:1234567890', () => {
    const result = format('1234567890');

    expect(result).toEqual('1234567890');
  });

  // Specimen from the OECD sheet
  it('format:123456780001', () => {
    const result = format('123456780001');

    expect(result).toEqual('12345678-0001');
  });

  test.each(['12345678-0001', '123456780001'])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual('123456780001');
  });

  test.each(['12345678-0000', '12345678-0002'])('validate:%s', value => {
    const result = validate(value);

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  test.each(['1234567890', '0123456789', '1234567890123'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.isValid).toBeTruthy();
    },
  );

  test.each(['A234567890', 'A2345678-0001', 'A234567890123'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.error).toBeInstanceOf(InvalidFormat);
    },
  );

  test.each(['123456789', '12345678901', '12345678901234'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.error).toBeInstanceOf(InvalidLength);
    },
  );
});
