import { validate, format } from './nace';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('eu/nace', () => {
  it.each([
    ['6210', '62.10'],
    ['621', '62.1'],
    ['62', '62'],
    ['A', 'A'],
  ])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['A', 'A'],
    ['v', 'V'],
    ['62', '62'],
    ['62.1', '621'],
    ['62.10', '6210'],
    ['03.30', '0330'],
    ['99.00', '9900'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['', InvalidLength], // empty
    ['62.100', InvalidLength], // national code
    ['6', InvalidFormat], // one digit
    ['A1', InvalidFormat], // letter and digit
    ['W', InvalidComponent], // no such section
    ['04', InvalidComponent], // no such division
    ['62.3', InvalidComponent], // no such group
    ['62.01', InvalidComponent], // revision 2.0 only
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
