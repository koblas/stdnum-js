import { validate, format } from './dic';
import { InvalidLength, InvalidChecksum } from '../exceptions';

describe('cz/dic', () => {
  it('format:CZ 12345679', () => {
    const result = format('CZ 12345679');

    expect(result).toEqual('12345679');
  });

  it('validate:CZ 12345679', () => {
    const result = validate('CZ 12345679');

    expect(result.isValid && result.compact).toEqual('12345679');
  });

  it('validate:1234567', () => {
    const result = validate('1234567');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:12345678', () => {
    const result = validate('12345678');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // Special 9-digit case (DIČ starting with 6), see issue #164. The numbers
  // are made up. In the first two, the calculation goes below 0 before the last
  // modulo, which JS and Python handle differently.
  it('validate:CZ600000008', () => {
    const result = validate('CZ600000008');

    expect(result.isValid).toBe(true);
  });

  it('validate:600000069', () => {
    const result = validate('600000069');

    expect(result.isValid).toBe(true);
  });

  it('validate:612345670', () => {
    const result = validate('612345670');

    expect(result.isValid).toBe(true);
  });

  // VAT-group ID (format 699nnnnnk).
  it('validate:699123457', () => {
    const result = validate('699123457');

    expect(result.isValid).toBe(true);
  });

  // Wrong check digit on the special case must still be rejected.
  it('validate:612345671', () => {
    const result = validate('612345671');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // Normal (non-special) 9-digit DIČ still delegates to rc and validates.
  it('validate:CZ991231123', () => {
    const result = validate('CZ991231123');

    expect(result.isValid && result.compact).toEqual('991231123');
  });
});

describe('cz/dic: person or company', () => {
  test.each([
    ['612345670', true, true],
    ['12345679', false, true],
  ])('%s', (value, isIndividual, isCompany) => {
    expect(validate(value)).toMatchObject({
      isValid: true,
      isIndividual,
      isCompany,
    });
  });
});
