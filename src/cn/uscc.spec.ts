import { validate, format } from './uscc';
import { InvalidLength, InvalidChecksum, InvalidFormat } from '../exceptions';

describe('cn/uscc', () => {
  it('format:91110000600037341L', () => {
    const result = format('91110000600037341L');

    expect(result).toEqual('91110000600037341L');
  });

  it('validate:91110000600037341L', () => {
    const result = validate('91110000600037341L');

    expect(result.isValid && result.compact).toEqual('91110000600037341L');
  });

  it('validate:12345678', () => {
    const result = validate('12345678');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  // The authority can be A, N or Y
  test.each(['A1110000123456789P', 'N21100001234567898', 'Y11100001234567893'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.isValid && result.compact).toEqual(value);
    },
  );

  it('validate:N21100001234567899', () => {
    const result = validate('N21100001234567899');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // Other letters, and letters in characters 2 to 8
  test.each(['B1110000600037341L', '9N110000600037341L', 'NN110000600037341L'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.error).toBeInstanceOf(InvalidFormat);
    },
  );

  it('validate:91110000600037342L', () => {
    const result = validate('91110000600037342L');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // Check character 0 (weighted sum % 31 === 0)
  test.each(['91340600MA2PBP2120', '911522010783762860'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.isValid).toEqual(true);
    },
  );

  it('validate:91340600MA2PBP2121', () => {
    const result = validate('91340600MA2PBP2121');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });
});
