import { validate, format } from './at_02';
import { InvalidChecksum, InvalidFormat, InvalidLength } from '../exceptions';

describe('eu/at_02', () => {
  it.each([['DE98 ZZZ 09999999999', 'DE98ZZZ09999999999']])(
    'format:%s',
    (value, formatted) => {
      expect(format(value)).toEqual(formatted);
    },
  );

  it.each([
    ['DE98 ZZZ 0999-9999/999', 'DE98ZZZ09999999999'], // test number of the Bundesbank
    ['mt50zzz670169305t', 'MT50ZZZ670169305T'], // example in EPC262-08
    ['DE98ABC09999999999', 'DE98ABC09999999999'], // the business code is not in the check digits
    ['DE97ZZZ00000000066', 'DE97ZZZ00000000066'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['DE98ZZZ', InvalidLength], // no national identifier
    ['DE98ZZZ00000000000000000000000000000', InvalidLength], // 36 characters
    ['1E98ZZZ09999999999', InvalidFormat], // digit in the country
    ['DEA8ZZZ09999999999', InvalidFormat], // letter in the check digits
    ['DE98ZZZ0999999999Ä', InvalidFormat], // other character
    ['DE97ZZZ09999999999', InvalidChecksum], // wrong check digits
    ['FR98ZZZ09999999999', InvalidChecksum], // other country
    ['DE99ZZZ00000000030', InvalidChecksum], // 99 instead of 02
    ['DE00ZZZ00000000066', InvalidChecksum], // 00 instead of 97
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
