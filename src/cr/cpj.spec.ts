import { validate, format } from './cpj';
import { InvalidLength, InvalidFormat, InvalidComponent } from '../exceptions';

describe('cr/cpj', () => {
  it('format:4 000 042138', () => {
    const result = format('4 000 042138');

    expect(result).toEqual('4-000-042138');
  });

  it('validate:3-101-999999', () => {
    const result = validate('3-101-999999');

    expect(result.isValid && result.compact).toEqual('3101999999');
  });

  it('validate:310132541', () => {
    const result = validate('310132541');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:3-534-123559', () => {
    const result = validate('3-534-123559');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  // The examples in the notice of the Registro Nacional
  it.each(['3-101-A00001', '3-102-A00002'])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(value.replace(/-/g, ''));
    expect(format(value)).toEqual(value);
  });

  it('validate:3-101-a00001', () => {
    const result = validate('3-101-a00001');

    expect(result.isValid && result.compact).toEqual('3101A00001');
  });

  it.each(['A-101-000001', '3-1A1-000001', '3-101-0000Ñ1', '3-101-0000.1'])(
    'validate:%s has a character that is not allowed there',
    value => {
      expect(validate(value).error).toBeInstanceOf(InvalidFormat);
    },
  );

  it('validate:3-534-A00001', () => {
    expect(validate('3-534-A00001').error).toBeInstanceOf(InvalidComponent);
  });
});
