import { validate, format } from './cui';
import {
  InvalidLength,
  InvalidChecksum,
  InvalidComponent,
} from '../exceptions';

describe('gt/cui', () => {
  it('format:2415751810000', () => {
    const result = format('2415751810000');

    expect(result).toEqual('2415-75181-0000');
  });

  it('validate:1587564440904', () => {
    const result = validate('1587564440904');

    expect(result.isValid && result.compact).toEqual('1587564440904');
  });

  it('validate:1580352240101', () => {
    const result = validate('1580352240101');

    expect(result.isValid && result.compact).toEqual('1580352240101');
  });

  it('validate:12345678', () => {
    const result = validate('12345678');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:1680352240101', () => {
    const result = validate('1680352240101');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // Made-up numbers for the municipalities Sipacate (0514) and Petatán (1333)
  it.each(['1234567890514', '1234567891333'])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(value);
  });

  // The first municipality code that isn't in use in the same departments
  it.each(['1234567890515', '1234567891334'])('validate:%s', value => {
    const result = validate(value);

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });
});
