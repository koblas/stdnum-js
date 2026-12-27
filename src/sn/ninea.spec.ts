import { validate, format } from './ninea';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('sn/ninea', () => {
  it('format:30672212G2', () => {
    expect(format('30672212G2')).toEqual('3067221 2G2');
  });

  it.each([
    ['306 7221', '3067221'],
    ['3067221-2G2', '30672212G2'],
    ['0,017,766 2G3', '00177662G3'],
    ['00140012G3', '00140012G3'],
    ['005,830,866 1V1', '0058308661V1'],
    ['0020884 2 G 3', '00208842G3'],
    ['005023081', '005023081'],
    ['0044440722V1', '0044440722V1'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['12345', InvalidLength], // too short
    ['VV34567', InvalidFormat], // letters
    ['30672213G2', InvalidComponent], // tax status
    ['30672212I2', InvalidComponent], // tax centre
    ['30672212GA', InvalidComponent], // legal form
    ['3067222', InvalidChecksum], // wrong check digit
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
