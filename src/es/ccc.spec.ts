import { validate, format } from './ccc';
import { InvalidChecksum, InvalidFormat, InvalidLength } from '../exceptions';

describe('es/ccc', () => {
  it.each([['12341234161234567890', '1234 1234 16 12345 67890']])(
    'format:%s',
    (value, formatted) => {
      expect(format(value)).toEqual(formatted);
    },
  );

  it.each([
    ['1234-1234-16 1234567890', '12341234161234567890'],
    ['00120345061234567890', '00120345061234567890'],
    ['12341234111234500004', '12341234111234500004'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['1234123416123456789', InvalidLength], // too short
    ['12X41234161234567890', InvalidFormat], // letter
    ['12341234261234567890', InvalidChecksum], // wrong first check digit
    ['12341234171234567890', InvalidChecksum], // wrong second check digit
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
