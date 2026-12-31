import { validate, format } from './ruc';
import {
  InvalidLength,
  InvalidChecksum,
  InvalidComponent,
} from '../exceptions';

describe('ec/ruc', () => {
  it('format:1792060346001', () => {
    const result = format('1792060346001');

    expect(result).toEqual('1792060346-001');
  });

  it('validate:1792060346-001', () => {
    const result = validate('1792060346-001');

    expect(result.isValid && result.compact).toEqual('1792060346001');
  });

  test.each(['0101016905001', '0962467429001', '1803557964001'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.isValid).toEqual(true);
    },
  );

  // A natural-person RUC is a cedula plus an establishment number; the
  // compact form keeps all 13 digits.
  test.each(['1700000001001', '1700000001002', '1234567897-001'])(
    'validate-natural-compact:%s',
    value => {
      const result = validate(value);

      expect(result.isValid && result.compact).toEqual(value.replace('-', ''));
      expect(result.isValid && result.isIndividual).toEqual(true);
    },
  );

  it('validate:1792060346-00', () => {
    const result = validate('1792060346-00');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  // Company RUCs have no published check digit, so numbers that fail the
  // historical mod-11 scheme are still valid.
  test.each(['1792060347001', '0993381661001', '1760001550001'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.isValid).toEqual(true);
    },
  );

  it('validate:0926687851-001', () => {
    // Natural-person RUC with an invalid cedula check digit
    const result = validate('0926687851-001');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  test.each(['0993381661000', '1760001550000', '2593381661001'])(
    'validate-invalid-component:%s',
    value => {
      const result = validate(value);

      expect(result.error).toBeInstanceOf(InvalidComponent);
    },
  );

  // Third digit 9 RUC that passes the public RUC mod-11 scheme
  it('validate:1792021746001', () => {
    const result = validate('1792021746001');

    expect(result.isValid && result.compact).toEqual('1792021746001');
  });

  // [value, isIndividual, isCompany]
  test.each([
    ['1234567897001', true, false],
    ['1760001238001', true, false], // third digit 6, 10th digit not 0
    ['1760001550001', false, true], // public body
    ['1792060346001', true, true], // company, or foreigner without a cedula
  ])('validate:%s (person or company)', (value, isIndividual, isCompany) => {
    expect(validate(value)).toEqual({
      isValid: true,
      compact: value,
      isIndividual,
      isCompany,
    });
  });

  it('validate:1760001239001', () => {
    // Not a public body, and the check digit of the cedula is wrong
    expect(validate('1760001239001').error).toBeInstanceOf(InvalidChecksum);
  });
});
