import { validate, format } from './referenciacatastral';
import { InvalidChecksum, InvalidFormat, InvalidLength } from '../exceptions';

describe('es/referenciacatastral', () => {
  it.each([['9872023VH5797S0001WX', '9872023 VH5797S 0001 WX']])(
    'format:%s',
    (value, formatted) => {
      expect(format(value)).toEqual(formatted);
    },
  );

  it.each([
    ['9872023 VH5797S 0001 WX', '9872023VH5797S0001WX'],
    ['4A08169P03PRAT0001LR', '4A08169P03PRAT0001LR'],
    ['99999A012000340000ZG', '99999A012000340000ZG'],
    ['12345ñ7ab1234c0001qs', '12345Ñ7AB1234C0001QS'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['987202 VH5797S 0001 WX', InvalidLength], // too short
    ['9872023/VH5797S 001 WX', InvalidFormat], // slash
    ['9872023VH5797S000112', InvalidFormat], // digits as check letters
    ['9872023 VH5797S 0001 XX', InvalidChecksum], // wrong first check letter
    ['9872023 VH5797S 0001 WW', InvalidChecksum], // wrong second check letter
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
