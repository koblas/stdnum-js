import { validate, format } from './maticna';
import { InvalidChecksum, InvalidFormat, InvalidLength } from '../exceptions';

describe('si/maticna', () => {
  it('format:9331310 000', () => {
    expect(format('9331310 000')).toEqual('9331310');
  });

  it.each([
    ['9331310', '9331310'],
    ['9331310000', '9331310'],
    ['9331310.255', '9331310255'],
    ['9331310z00', '9331310Z00'],
    ['5000050', '5000050'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['12345', InvalidLength], // too short
    ['933A310', InvalidFormat], // letter
    ['9331310AA0', InvalidFormat], // unit with two letters
    ['9331311', InvalidChecksum], // wrong check digit
    ['5000130', InvalidChecksum], // remainder 0 is not issued
    ['5000131', InvalidChecksum], // remainder 0 is not issued
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
