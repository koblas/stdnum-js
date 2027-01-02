import { validate, format } from './nif';
import { format as cifFormat } from './cif';
import { format as dniFormat } from './dni';
import { format as nieFormat } from './nie';
import { InvalidLength, InvalidChecksum, InvalidFormat } from '../exceptions';

describe('es/nif', () => {
  it('format:ES B58378431', () => {
    const result = format('ES B58378431');

    expect(result).toEqual('B-5837843-1');
  });

  it.each([
    ['B58378431', cifFormat],
    ['Q2876031B', cifFormat],
    ['M1234567L', dniFormat],
    ['54362315K', dniFormat],
    ['X5253868R', nieFormat],
  ])('formats %s the way its own validator does', (value, own) => {
    expect(format(value)).toEqual(own(value));
  });

  it.each([
    ['54362315K', '54362315-K'],
    ['ES 54362315-K', '54362315-K'],
    ['X5253868R', 'X-5253868-R'],
    ['ES X-5253868-R', 'X-5253868-R'],
  ])('format:%s puts a hyphen before the check letter', (input, expected) => {
    expect(format(input)).toEqual(expected);
  });

  it('format:M1234567L puts a hyphen before the check letter', () => {
    expect(format('M1234567L')).toEqual('M1234567-L');
  });

  it('validate:ES B-58378431', () => {
    const result = validate('ES B-58378431');

    expect(result.isValid && result.compact).toEqual('B58378431');
  });

  it('validate:B64717838', () => {
    const result = validate('B64717838');

    expect(result.isValid && result.compact).toEqual('B64717838');
  });

  it('validate:54362315K', () => {
    const result = validate('54362315K');

    expect(result.isValid && result.compact).toEqual('54362315K');
  });

  it('validate:X-5253868-R', () => {
    const result = validate('X-5253868-R');

    expect(result.isValid && result.compact).toEqual('X5253868R');
  });

  it('validate:M-1234567-L', () => {
    const result = validate('M-1234567-L');

    expect(result.isValid && result.compact).toEqual('M1234567L');
  });

  // A letter inside the digits, with a check letter that matches the
  // digits before it
  it('validate:M1L34567R', () => {
    const result = validate('M1L34567R');

    expect(result.error).toBeInstanceOf(InvalidFormat);
  });

  it('validate:B647178390', () => {
    const result = validate('54362315');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:B64717839', () => {
    const result = validate('B64717839');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });
});
