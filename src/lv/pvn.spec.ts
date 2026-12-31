import { validate, format } from './pvn';
import {
  InvalidLength,
  InvalidChecksum,
  InvalidComponent,
} from '../exceptions';

describe('lv/pvn', () => {
  it('format:LV 4000 3521 600', () => {
    const result = format('LV 4000 3521 600');

    expect(result).toEqual('4000 3521 600');
  });

  it('validate:LV 4000 3521 600', () => {
    const result = validate('LV 4000 3521 600');

    expect(result.isValid && result.compact).toEqual('40003521600');
  });

  it('validate:161175-19997', () => {
    const result = validate('161175-19997');

    expect(result.isValid && result.compact).toEqual('16117519997');
  });

  it('validate:161375-19997', () => {
    const result = validate('161375-19997');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:12345678', () => {
    const result = validate('12345678');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:40003521601', () => {
    const result = validate('40003521601');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // Personal codes issued since 2017-07-01 start with 32 to 39. Their other
  // digits are random, so they have no birth date and no check digit. The
  // values from 33 on are made up, and so are those after the first 5
  test.each([
    '32867300679',
    '32579461005',
    '33000000002',
    '38000000005',
    '39999999997',
    '32867300678',
    '33000000003',
    '38000000000',
    '39999999999',
  ])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid && result.isIndividual).toEqual(true);
  });

  // Older personal codes still have a check digit
  it('validate:161175-19998', () => {
    const result = validate('161175-19998');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // 30 and 31 are days, so the code still needs a valid birth date
  it('validate:31130000001', () => {
    const result = validate('31130000001');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });
});
