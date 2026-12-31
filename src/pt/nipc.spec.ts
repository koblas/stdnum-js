import { validate, format } from './nipc';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidLength,
} from '../exceptions';

describe('pt/nipc', () => {
  it('format:501964843', () => {
    expect(format('501964843')).toEqual('501 964 843');
  });

  test.each(['501964843', '980123453'])('validate:%s', value => {
    expect(validate(value)).toEqual({
      isValid: true,
      compact: value,
      isIndividual: false,
      isCompany: true,
    });
  });

  // The check digit is right, but these are numbers of people
  test.each(['123456789', '451234561'])('validate:%s', value => {
    expect(validate(value).error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:501964842', () => {
    expect(validate('501964842').error).toBeInstanceOf(InvalidChecksum);
  });

  it('validate:50196484', () => {
    expect(validate('50196484').error).toBeInstanceOf(InvalidLength);
  });
});
