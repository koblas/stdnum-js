import { validate, format } from './kodemelli';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('ir/kodemelli', () => {
  it('format:0013017136', () => {
    expect(format('0013017136')).toEqual('001-301713-6');
  });

  it.each([
    ['001-301713-6', '0013017136'],
    ['۰۰۱۳۰۱۷۱۳۶', '0013017136'],
    ['0169694380', '0169694380'],
    ['0034425391', '0034425391'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['13017136', InvalidLength], // leading zeros missing
    ['001301713A', InvalidFormat], // letter
    ['0010000003', InvalidComponent], // serial number 0
    ['1111111111', InvalidComponent], // repeated digit
    ['0013017137', InvalidChecksum], // wrong check digit
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
