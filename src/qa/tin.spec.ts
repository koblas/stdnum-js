import { validate, format } from './tin';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('qa/tin', () => {
  it('format:5000 485 011', () => {
    expect(format('5000 485 011')).toEqual('5000485011');
  });

  it.each([
    ['5000000109', '5000000109'], // the sample certificate in the OECD sheet
    ['5000485011', '5000485011'], // Vodafone Qatar
    ['5000576330', '5000576330'], // Estithmar Holding
    ['5000657460', '5000657460'], // Qatar Islamic Insurance
    ['500-048-5011', '5000485011'],
    ['٥٠٠٠٤٨٥٠١١', '5000485011'], // Arabic-Indic digits
    ['T00001', 'T00001'], // the example in the OECD sheet
    ['T00091', 'T00091'], // Lesha Bank
    ['t 00091', 'T00091'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['500048501', InvalidLength], // too short
    ['50004850110', InvalidLength], // too long
    ['T0001', InvalidLength],
    ['T000001', InvalidLength],
    ['500048501A', InvalidFormat], // letter
    ['T0000A', InvalidFormat],
    ['3000485011', InvalidComponent], // doesn't start with 5
    ['5000485012', InvalidChecksum], // wrong check digit
    ['5000458011', InvalidChecksum], // two digits swapped
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});

describe('qa/tin: person or company', () => {
  test.each([
    ['5000485011', true, true],
    ['T00001', false, true],
  ])('%s', (value, isIndividual, isCompany) => {
    expect(validate(value)).toMatchObject({
      isValid: true,
      isIndividual,
      isCompany,
    });
  });
});
