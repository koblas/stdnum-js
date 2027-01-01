import { validate, format } from './tva';
import { InvalidLength, InvalidChecksum } from '../exceptions';

describe('fr/tva', () => {
  it('format:Fr 40 303 265045', () => {
    const result = format('Fr 40 303 265045');

    expect(result).toEqual('40 303 265 045');
  });

  it('validate:Fr 40 303 265 045', () => {
    const result = validate('Fr 40 303 265 045');

    expect(result.isValid && result.compact).toEqual('40303265045');
  });

  test.each([
    '40303265045',
    '23334175221',
    'K7399859412',
    '4Z123456782',
    '04494887854', // First digit of checksum is 0
    'FR04494887854', // First digit of checksum is 0
    'FR84323140392',
  ])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid).toEqual(true);
  });

  // Made up. The SIREN fails the Luhn check, but the check digits are right
  it('validate:32123456789', () => {
    const result = validate('32123456789');

    expect(result.isValid && result.compact).toEqual('32123456789');
  });

  // The check digits are still checked
  it('validate:33123456789', () => {
    const result = validate('33123456789');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // With a letter, the SIREN must pass the Luhn check. The key fits this one
  it('validate:A8123456789', () => {
    const result = validate('A8123456789');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // Made up. The two check characters of this number are FR (issue #411)
  it.each(['FR123450249', 'FRFR123450249', 'FR FR 123 450 249'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.isValid && result.compact).toEqual('FR123450249');
    },
  );

  it('format:FR123450249', () => {
    const result = format('FR123450249');

    expect(result).toEqual('FR 123 450 249');
  });

  // The check characters FR don't fit this number
  it('validate:FR123450256', () => {
    const result = validate('FR123450256');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // The country code twice is still wrong
  it('validate:FRFR40303265045', () => {
    const result = validate('FRFR40303265045');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:12345678', () => {
    const result = validate('12345678');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:84 323 140 391', () => {
    const result = validate('84 323 140 391');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });
});
