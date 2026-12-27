import { validate, format } from './postal_code';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('es/postal_code', () => {
  it.each([['28 013', '28013']])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['01001', '01001'], // first province
    ['19001', '19001'],
    ['50001', '50001'], // last province
    ['51001', '51001'], // Ceuta
    ['52001', '52001'], // Melilla
    ['28071', '28071'], // state agencies in Madrid
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['5200', InvalidLength], // too short
    ['520000', InvalidLength], // too long
    ['2801A', InvalidFormat], // letter
    ['00000', InvalidComponent], // no province 00
    ['53000', InvalidComponent], // no province 53
    ['60000', InvalidComponent], // no province 60
    ['99999', InvalidComponent], // no province 99
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
