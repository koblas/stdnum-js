import { validate, format } from './civilid';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

// All numbers here are made up. They have a birth date in 1900, a date that is not
// possible, or the serial number 0000, so that they are not a living person's.
describe('kw/civilid', () => {
  it('format:2000101 0000 1', () => {
    expect(format('2000101 0000 1')).toEqual('200010100001');
  });

  it.each([
    ['200010100001', '200010100001'], // 1 January 1900
    ['300022900004', '300022900004'], // 29 February 2000
    ['200010100079', '200010100079'], // the highest check digit
    ['2000101-0000-1', '200010100001'],
    ['٢٠٠٠١٠١٠٠٠٠١', '200010100001'], // Arabic-Indic digits
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  // The calculation gives 10 for the serial number 0001 and 11 for 0006
  it.each([
    ['200010100010'],
    ['200010100011'],
    ['200010100060'],
    ['200010100061'],
  ])('rejects %s, which has no check digit', value => {
    expect(validate(value).error).toBeInstanceOf(InvalidChecksum);
  });

  it.each([
    ['20001010000', InvalidLength], // too short
    ['2000101000010', InvalidLength], // too long
    ['20001010000A', InvalidFormat], // letter
    ['100010100003', InvalidComponent], // the first digit is not 2 or 3
    ['200130100006', InvalidComponent], // month 13
    ['200022900006', InvalidComponent], // 1900 had no 29 February
    ['399123100009', InvalidComponent], // born in 2099
    ['200010100002', InvalidChecksum], // wrong check digit
    ['200010100017', InvalidChecksum], // wrong serial number
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
