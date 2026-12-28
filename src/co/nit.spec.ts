import { validate, format } from './nit';
import { InvalidLength, InvalidChecksum } from '../exceptions';

describe('co/nit', () => {
  it('format:213.123.4321', () => {
    const result = format('213.123.4321');

    expect(result).toEqual('213.123.432-1');
  });

  it('format:15.252.525-0', () => {
    const result = format('15.252.525-0');

    expect(result).toEqual('15.252.525-0');
  });

  it('format:10184648519', () => {
    const result = format('10184648519');

    expect(result).toEqual('1.018.464.851-9');
  });

  it('format:1234567-8', () => {
    const result = format('1234567-8');

    expect(result).toEqual('1.234.567-8');
  });

  test.each([
    ['', ''],
    [' .-', ''],
    ['1', '1'],
    ['12', '1-2'],
  ])('format of short value:%j', (input, expected) => {
    expect(format(input)).toEqual(expected);
  });

  it('validate:213.123.432-1', () => {
    const result = validate('213.123.432-1');

    expect(result.isValid && result.compact).toEqual('2131234321');
  });

  it('validate:10184648519', () => {
    const result = validate('10184648519');

    expect(result.isValid && result.compact).toEqual('10184648519');
  });

  it('validate:900544472-2', () => {
    const result = validate('900544472-2');

    expect(result.isValid && result.compact).toEqual('9005444722');
  });

  it('validate:21312', () => {
    const result = validate('21312');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:2131234325', () => {
    const result = validate('2131234325');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });
});
