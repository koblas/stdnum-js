import { validate, format } from './cif';
import { InvalidLength, InvalidChecksum } from '../exceptions';

describe('ro/cif', () => {
  it('format:RO 185 472 90', () => {
    const result = format('RO 185 472 90');

    expect(result).toEqual('185 472 90');
  });

  it('validate:RO 185 472 90', () => {
    const result = validate('RO 185 472 90');

    expect(result.isValid && result.compact).toEqual('18547290');
  });

  it('validate:185 472 90', () => {
    const result = validate('185 472 90');

    expect(result.isValid && result.compact).toEqual('18547290');
  });

  it('validate:1630615123457', () => {
    const result = validate('1630615123457');

    expect(result.isValid && result.compact).toEqual('1630615123457');
  });

  // The sample number of the OECD sheet
  test.each(['9000123456789', 'RO 9000123456789'])('validate:%s', value => {
    const result = validate(value);

    expect(result).toEqual({
      isValid: true,
      compact: '9000123456789',
      isIndividual: true,
      isCompany: false,
    });
  });

  it('validate:9001123456789', () => {
    const result = validate('9001123456789');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  it('validate:900012345678', () => {
    const result = validate('900012345678');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:123456789012', () => {
    const result = validate('123456789012');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:185 472 91', () => {
    const result = validate('185 472 91');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });
});
