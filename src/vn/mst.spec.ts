import { validate, format } from './mst';
import {
  InvalidLength,
  InvalidFormat,
  InvalidComponent,
  InvalidChecksum,
} from '../exceptions';

describe('va/mst', () => {
  it('format:01.00.112.437', () => {
    const result = format('01.00.112.437');

    expect(result).toEqual('0100112437');
  });

  it('format:0312 68 78 78 - 001', () => {
    const result = format('0312 68 78 78 - 001');

    expect(result).toEqual('0312687878-001');
  });

  // Made up. Born in 1900, so it is very unlikely to be anyone's number
  it('format:001 000 012 345', () => {
    const result = format('001 000 012 345');

    expect(result).toEqual('001000012345');
  });

  it('validate:0100233488', () => {
    const result = validate('0100233488');

    expect(result.isValid && result.compact).toEqual('0100233488');
  });

  it('validate:0314409058-002', () => {
    const result = validate('0314409058-002');

    expect(result.isValid && result.compact).toEqual('0314409058002');
  });

  it('validate:001000012345', () => {
    const result = validate('001000012345');

    expect(result).toEqual({
      isValid: true,
      compact: '001000012345',
      isIndividual: true,
      isCompany: false,
    });
  });

  it('validate:001299012345, born in 2099', () => {
    const result = validate('001299012345');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:00100001234A', () => {
    const result = validate('00100001234A');

    expect(result.error).toBeInstanceOf(InvalidFormat);
  });

  it('validate:00100001234', () => {
    const result = validate('00100001234');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:12345678', () => {
    const result = validate('12345678');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:0100233480', () => {
    const result = validate('0100233480');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });
});

describe('vn/mst: person or company', () => {
  test.each([
    ['0123456787', true, true],
    ['0312687878001', false, true],
    ['001000012345', true, false],
  ])('%s', (value, isIndividual, isCompany) => {
    expect(validate(value)).toMatchObject({
      isValid: true,
      isIndividual,
      isCompany,
    });
  });
});
