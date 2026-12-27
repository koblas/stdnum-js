import { validate, format } from './upn';
import { InvalidChecksum, InvalidFormat, InvalidLength } from '../exceptions';

describe('gb/upn', () => {
  it.each([['h801200001001', 'H801200001001']])(
    'format:%s',
    (value, formatted) => {
      expect(format(value)).toEqual(formatted);
    },
  );

  it.each([
    ['H801200001001', 'H801200001001'],
    ['X00180001701A', 'X00180001701A'],
    ['W660200024001', 'W660200024001'],
    ['Y943200024002', 'Y943200024002'],
    ['A801200024022', 'A801200024022'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['H80120000100', InvalidLength], // too short
    ['H8012000010011', InvalidLength], // too long
    ['8801200001001', InvalidFormat], // no check letter
    ['S801200001001', InvalidFormat], // S is never used
    ['X80120000A001', InvalidFormat], // letter in the middle
    ['X00180001701O', InvalidFormat], // O is never used
    ['A801200001001', InvalidChecksum], // wrong check letter
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
