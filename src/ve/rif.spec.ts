import { validate, format } from './rif';
import {
  InvalidLength,
  InvalidComponent,
  InvalidChecksum,
} from '../exceptions';

describe('ve/rif', () => {
  it('format:V114702834', () => {
    const result = format('V114702834');

    expect(result).toEqual('V-11470283-4');
  });

  it('validate:V-11470283-4', () => {
    const result = validate('V-11470283-4');

    expect(result.isValid && result.compact).toEqual('V114702834');
  });

  test.each(['C123456784', 'C-98765432-4'])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid && result.isCompany).toEqual(true);
    expect(result.isValid && result.isIndividual).toEqual(false);
  });

  it('validate:C-12345678-5', () => {
    const result = validate('C-12345678-5');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  it('validate:O-11470283-3', () => {
    const result = validate('O-11470283-3');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:12345678', () => {
    const result = validate('12345678');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:V-11470283-3', () => {
    const result = validate('V-11470283-3');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });
});

describe('ve/rif: person or company', () => {
  test.each([
    ['P123456780', true, false],
    ['V114702834', true, false],
  ])('%s', (value, isIndividual, isCompany) => {
    expect(validate(value)).toMatchObject({
      isValid: true,
      isIndividual,
      isCompany,
    });
  });
});
