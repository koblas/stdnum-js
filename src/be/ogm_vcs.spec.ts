import { validate, format } from './ogm_vcs';
import { InvalidChecksum, InvalidFormat, InvalidLength } from '../exceptions';

describe('be/ogm_vcs', () => {
  it('format:010806817183', () => {
    expect(format('010806817183')).toEqual('010/8068/17183');
  });

  it.each([
    ['+++010/8068/17183+++', '010806817183'],
    ['000000009797', '000000009797'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['01080681718', InvalidLength], // too short
    ['01080681718A', InvalidFormat], // letter
    ['000000000000', InvalidFormat], // all zeros
    ['010/8068/17180', InvalidChecksum], // wrong check digits
    ['000000009700', InvalidChecksum], // remainder 0 written as 00
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
