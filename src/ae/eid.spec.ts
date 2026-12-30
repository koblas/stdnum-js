import { validate, format } from './eid';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('ae/eid', () => {
  it('format:784194512345670', () => {
    expect(format('784194512345670')).toEqual('784-1945-1234567-0');
  });

  // The examples in the UAE Design System and in the health data standard of Abu
  // Dhabi. They are not numbers of people. The Luhn check digit fits only the
  // second one.
  it.each([
    ['784-1945-1234567-0', '784194512345670'],
    ['784198012345678', '784198012345678'],
    ['784 1945 1234567 0', '784194512345670'],
    ['٧٨٤١٩٤٥١٢٣٤٥٦٧٠', '784194512345670'], // Arabic-Indic digits
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['78419451234567', InvalidLength], // too short
    ['7841945123456700', InvalidLength], // too long
    ['78419451234567A', InvalidFormat], // letter
    ['682194512345670', InvalidComponent], // doesn't start with 784
    ['000000000000000', InvalidComponent], // written for a person without a card
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
