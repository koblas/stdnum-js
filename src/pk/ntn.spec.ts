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

  it('format:5410498905786 (CNIC)', () => {
    expect(format('5410498905786')).toEqual('54104-9890578-6');
  });

  it('validate:54104-9890578-6 (CNIC)', () => {
    expect(validate('54104-9890578-6')).toEqual({
      isValid: true,
      compact: '5410498905786',
      isIndividual: true,
      isCompany: false,
    });
  });

  it('validate:94104-9890578-6 (CNIC bad province)', () => {
    expect(validate('94104-9890578-6').error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:54104-9890578-0 (CNIC bad gender)', () => {
    expect(validate('54104-9890578-0').error).toBeInstanceOf(InvalidComponent);
  });
});
