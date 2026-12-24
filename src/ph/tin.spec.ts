import { validate, format } from './tin';
import { InvalidFormat, InvalidLength } from '../exceptions';

describe('ph/tin', () => {
  it('format:123456789', () => {
    const result = format('123456789');

    expect(result).toEqual('123456789');
  });

  test.each([
    '123456789',
    '123456789000',
    '123-456-789-0000',
    '123-456-789-00000', // sample invoice in BIR RMC 77-2024
  ])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid).toBeTruthy();
  });

  test.each(['1234567890'])('validate:%s', value => {
    const result = validate(value);

    expect(result.error).toBeInstanceOf(InvalidFormat);
  });

  test.each(['12345678', '111111111111111', '11111111'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.error).toBeInstanceOf(InvalidLength);
    },
  );
});
