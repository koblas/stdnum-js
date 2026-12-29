import { validate, format } from './vat';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('sa/vat', () => {
  it('format:300 535 787 600 003', () => {
    expect(format('300 535 787 600 003')).toEqual('300535787600003');
  });

  // Published by companies, see the sources in vat.ts
  it.each([
    ['300535787600003', '300535787600003'],
    ['310339245200003', '310339245200003'],
    ['300912592800003', '300912592800003'],
    ['300054031910003', '300054031910003'], // VAT group
    ['300 535 787 600 003', '300535787600003'],
    ['٣٠٠٥٣٥٧٨٧٦٠٠٠٠٣', '300535787600003'], // Arabic-Indic digits
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  // Made up. No published number has the check digit 0.
  it.each([
    ['300000018000003'], // the remainder is 0, so 11 becomes 0
    ['300000004000003'], // the remainder is 1, so 10 becomes 0
  ])('accepts the check digit 0 in %s', value => {
    expect(validate(value).isValid).toEqual(true);
  });

  it.each([
    ['3005357876', InvalidLength], // only the TIN
    ['3005357876000031', InvalidLength], // too long
    ['30053578760000A', InvalidFormat], // letter
    ['100535787600003', InvalidComponent], // doesn't start with 3
    ['300535787600001', InvalidComponent], // doesn't end with 3
    ['300535787700003', InvalidChecksum], // wrong check digit
    ['300353787600003', InvalidChecksum], // two digits swapped
    ['310122393500003', InvalidChecksum], // example in ZATCA's guideline
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
