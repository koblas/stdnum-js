import { validate } from './run';
import { InvalidChecksum, InvalidLength } from '../exceptions';

describe('cl/run', () => {
  it('validate:12.345.678-5', () => {
    expect(validate('12.345.678-5')).toEqual({
      isValid: true,
      compact: '123456785',
      isIndividual: true,
      isCompany: false,
    });
  });

  it('validate:12.345.678-4', () => {
    expect(validate('12.345.678-4').error).toBeInstanceOf(InvalidChecksum);
  });

  it('validate:1234', () => {
    expect(validate('1234').error).toBeInstanceOf(InvalidLength);
  });
});
