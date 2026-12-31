import { validate, format, compact } from './pin';
import { InvalidFormat, InvalidLength } from '../exceptions';

describe('az/pin', () => {
  it('format:1ab 2c3d', () => {
    const result = format('1ab 2c3d');

    expect(result).toEqual('1AB2C3D');
  });

  it('compact:1ab 2c3d', () => {
    const result = compact('1ab 2c3d');

    expect(result).toEqual('1AB2C3D');
  });

  // Made-up values: 7 characters, or 5 and 6 on residence permits
  test.each(['1AB2C3D', '1ab2c3d', '1AB2C', '1AB2C3'])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(value.toUpperCase());
  });

  // The letter O is never used
  test.each(['1AB2C3O', '1AB2C-D'])('validate:%s', value => {
    const result = validate(value);

    expect(result.error).toBeInstanceOf(InvalidFormat);
  });

  // 10 digits is the length of the tax number (az/tin)
  test.each(['1AB2', '12345678', '1234567890'])('validate:%s', value => {
    const result = validate(value);

    expect(result.error).toBeInstanceOf(InvalidLength);
  });
});
