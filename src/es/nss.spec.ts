import { validate, format } from './nss';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidLength,
} from '../exceptions';

describe('es/nss', () => {
  it('format:281234567840', () => {
    const result = format('281234567840');

    expect('28-1234567840').toEqual(result);
  });

  it.each(['281234567840'])('validate:%s', (value: string) => {
    const result = validate(value);

    expect(value).toEqual(result.isValid && result.compact);
  });

  // Made-up numbers from Ceuta (51) and Melilla (52)
  it.each(['511000000036', '521000000020'])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(value);
  });

  it('validate:77 12345678 40', () => {
    const result = validate('77 12345678 40');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:28 12345678 4', () => {
    const result = validate('28 12345678 4');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  // Made-up numbers. The first 0 of the 8 digits is not part of the checksum
  it.each([
    ['28', '01234567', '42', '85'],
    ['08', '00000123', '52', '92'],
    ['66', '09999999', '47', '86'],
  ])('validate:%s %s has the checksum %s', (province, body, check, wrong) => {
    const value = `${province}${body}${check}`;
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(value);
    expect(validate(`${province}${body}${wrong}`).error).toBeInstanceOf(
      InvalidChecksum,
    );
  });

  it('validate:28 12345678 41', () => {
    const result = validate('28 12345678 41');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });
});
