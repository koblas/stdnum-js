import { validate, format } from './qid';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

// All numbers here are made up. They have the serial number 00000, or a year of
// birth that is not possible, so that they are not a person's.
describe('qa/qid', () => {
  it('format:200 634 00000', () => {
    expect(format('200 634 00000')).toEqual('20063400000');
  });

  it.each([
    ['20063400000', '20063400000'], // born in 1900, from Qatar
    ['29925000000', '29925000000'], // born in 1999, from France
    ['30035600000', '30035600000'], // born in 2000, from India
    ['98835600000', '98835600000'], // starts with 9
    ['300-356-00000', '30035600000'],
    ['٣٠٠٣٥٦٠٠٠٠٠', '30035600000'], // Arabic-Indic digits
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['2006340000', InvalidLength], // too short
    ['200634000000', InvalidLength], // too long
    ['2006340000A', InvalidFormat], // letter
    ['10063400000', InvalidComponent], // the first digit is not 2, 3 or 9
    ['39963400000', InvalidComponent], // born in 2099
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
