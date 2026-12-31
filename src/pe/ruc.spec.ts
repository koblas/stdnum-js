import { validate, format } from './ruc';
import { InvalidLength, InvalidChecksum } from '../exceptions';

describe('pe/cui', () => {
  it('format:20512333797', () => {
    const result = format('20512333797');

    expect(result).toEqual('20512333797');
  });

  it('validate:20512333797', () => {
    const result = validate('20512333797');

    expect(result.isValid && result.compact).toEqual('20512333797');
  });

  it('validate:205123337', () => {
    const result = validate('205123337');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:20512333798', () => {
    const result = validate('20512333798');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  it('validate:20480977239', () => {
    const result = validate('20480977239');

    expect(result.isValid && result.compact).toEqual('20480977239');
  });

  it('validate:20503644968', () => {
    const result = validate('20503644968');

    expect(result.isValid && result.compact).toEqual('20503644968');
  });

  it('validate:20515397290', () => {
    const result = validate('20515397290');

    expect(result.isValid && result.compact).toEqual('20515397290');
  });
});

describe('pe/ruc: person or company', () => {
  test.each([
    ['10123456781', true, false],
    ['15123456782', true, false],
    ['16123456789', false, false],
    ['17123456785', false, false],
    ['20123456786', false, true],
  ])('%s', (value, isIndividual, isCompany) => {
    expect(validate(value)).toMatchObject({
      isValid: true,
      isIndividual,
      isCompany,
    });
  });
});
