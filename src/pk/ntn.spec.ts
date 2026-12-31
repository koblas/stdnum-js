import { validate, format } from './ntn';
import { InvalidLength, InvalidComponent } from '../exceptions';

describe('pk/ntn', () => {
  it('format:1234567', () => {
    const result = format('1234567');

    expect(result).toEqual('1234567');
  });

  it('validate:1234567', () => {
    const result = validate('1234567');

    expect(result.isValid && result.compact).toEqual('1234567');
  });

  it('validate:123456', () => {
    const result = validate('123456');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('format:1234512345671 (CNIC)', () => {
    expect(format('1234512345671')).toEqual('12345-1234567-1');
  });

  it('validate:12345-1234567-1 (CNIC)', () => {
    expect(validate('12345-1234567-1')).toEqual({
      isValid: true,
      compact: '1234512345671',
      isIndividual: true,
      isCompany: false,
    });
  });

  it('validate:92345-1234567-1 (CNIC bad province)', () => {
    expect(validate('92345-1234567-1').error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:12345-1234567-0 (CNIC bad gender)', () => {
    expect(validate('12345-1234567-0').error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:1234567 (a person or a company)', () => {
    expect(validate('1234567')).toEqual({
      isValid: true,
      compact: '1234567',
      isIndividual: true,
      isCompany: true,
    });
  });
});
