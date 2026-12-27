import { validate, format } from './cae';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('es/cae', () => {
  it('format:ES 00008V1488Q', () => {
    expect(format('ES 00008V1488Q')).toEqual('ES00008V1488Q');
  });

  it.each([
    ['ES00008V1488Q', 'ES00008V1488Q'],
    ['es00046f7567a', 'ES00046F7567A'],
    ['ES00028T2567A', 'ES00028T2567A'],
    ['ES00056GP567A', 'ES00056GP567A'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['00008V1488', InvalidLength], // no prefix
    ['IT00008V1567A', InvalidFormat], // not Spain
    ['ES00108V1567A', InvalidFormat], // digits 3 to 5 are not 0
    ['ES000081V567A', InvalidFormat], // activity starts with a digit
    ['ES00008V1X67A', InvalidFormat], // letter in the serial number
    ['ES00008V15670', InvalidFormat], // digit at the end
    ['ES00000V1567A', InvalidComponent], // office 00
    ['ES00057V1567A', InvalidComponent], // office 57
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
