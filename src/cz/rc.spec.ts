import { validate, format } from './rc';
import {
  InvalidLength,
  InvalidChecksum,
  InvalidComponent,
} from '../exceptions';

describe('cz/rc', () => {
  it('format:7103192745', () => {
    const result = format('7103192745');

    expect(result).toEqual('710319/2745');
  });

  it('validate:710319/2745', () => {
    const result = validate('710319/2745');

    expect(result.isValid && result.compact).toEqual('7103192745');
  });

  it('validate:991231123', () => {
    const result = validate('991231123');

    expect(result.isValid && result.compact).toEqual('991231123');
  });

  // 9 digits with year 80: born in 1880
  it('validate:800101/123', () => {
    const result = validate('800101/123');

    expect(result.isValid && result.compact).toEqual('800101123');
  });

  it('validate:1103492745', () => {
    const result = validate('1103492745');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:590312/12', () => {
    const result = validate('590312/12');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:7103192746', () => {
    const result = validate('7103192746');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // Made up, with the right check digit. 20 or 70 is added to the month
  test.each(['0421011008', '0471011002'])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(value);
  });

  // No such months
  test.each(['0441011010', '0491011004'])('validate:%s', value => {
    const result = validate(value);

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  // 20 is added only in numbers with 10 digits
  test.each(['402101123', '407101123'])('validate:%s', value => {
    const result = validate(value);

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  // The serial 000 was given out before 1954
  it('validate:400101000', () => {
    const result = validate('400101000');

    expect(result.isValid && result.compact).toEqual('400101000');
  });
});
