import { validate, format } from './nin';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

// All numbers here are made up.
describe('sa/nin', () => {
  it('format:1000 000 008', () => {
    expect(format('1000 000 008')).toEqual('1000000008');
  });

  it.each([
    ['1000000008', '1000000008'], // citizen
    ['2000000006', '2000000006'], // resident
    ['1000000040', '1000000040'], // check digit 0
    ['2000000030', '2000000030'], // check digit 0
    ['1000-000-008', '1000000008'],
    ['١٠٠٠٠٠٠٠٠٨', '1000000008'], // Arabic-Indic digits
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it('is the number of a person', () => {
    expect(validate('1000000008')).toMatchObject({
      isIndividual: true,
      isCompany: false,
    });
  });

  it.each([
    ['100000000', InvalidLength], // too short
    ['10000000080', InvalidLength], // too long
    ['100000000A', InvalidFormat], // letter
    ['3000000004', InvalidComponent], // visitor
    ['7000018668', InvalidComponent], // company
    ['1000000009', InvalidChecksum], // wrong check digit
    ['1000000400', InvalidChecksum], // two digits swapped
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
