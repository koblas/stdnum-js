import { validate, format } from './tin';
import { InvalidComponent, InvalidFormat, InvalidLength } from '../exceptions';

describe('us/tin', () => {
  it.each([
    ['123456789', '123-45-6789'],
    ['912903456', '912-90-3456'],
    ['912933456', '912-93-3456'],
    ['040001234', '04-0001234'],
    ['P-12345678', 'P12345678'],
    ['041234567', '041-23-4567'],
    ['123-456', '123456'],
  ])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['123-45-6789', '123456789'],
    ['04-1234567', '041234567'],
    ['P-12345678', 'P12345678'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['073456789', true, false], // SSN only, 07 isn't an EIN prefix
    ['960501234', true, false], // ITIN only
    ['960931234', true, false], // ATIN only
    ['P12345678', true, false], // PTIN
    ['040001234', false, true], // EIN only, no SSN has 00 in the middle
    ['041234567', true, true], // SSN or EIN
    ['912903456', true, true], // ITIN or EIN
    ['912933456', true, true], // ATIN or EIN
  ])('kind of %s', (value, isIndividual, isCompany) => {
    expect(validate(value)).toMatchObject({
      isValid: true,
      isIndividual,
      isCompany,
    });
  });

  it.each([
    ['12345678', InvalidLength], // too short
    ['1234567890', InvalidLength], // too long
    ['A12345678', InvalidFormat], // wrong letter
    ['12345678P', InvalidFormat], // letter at the end
    ['P00000000', InvalidComponent], // PTIN of all zeros
    ['000123456', InvalidComponent], // no kind starts with 000
    ['960661234', InvalidComponent], // no kind has 96 and 66
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
