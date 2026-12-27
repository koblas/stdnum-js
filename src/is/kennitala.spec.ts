import { validate, format } from './kennitala';
import {
  InvalidLength,
  InvalidFormat,
  InvalidChecksum,
  InvalidComponent,
} from '../exceptions';

describe('is/kennitala', () => {
  it('format:4504013150', () => {
    const result = format('4504013150');

    expect(result).toEqual('450401-3150');
  });

  // Valid check digit, but the century digit must be 9 or 0
  it('validate:1201743391', () => {
    const result = validate('1201743391');

    expect(result.error).toBeInstanceOf(InvalidFormat);
  });

  it('validate:450401-3150', () => {
    const result = validate('450401-3150');

    expect(result.isValid && result.compact).toEqual('4504013150');
    expect(result.isValid && result.isCompany).toEqual(true);
  });

  it('validate:120174-3399', () => {
    const result = validate('120174-3399');

    expect(result.isValid && result.compact).toEqual('1201743399');
    expect(result.isValid && result.isIndividual).toEqual(true);
  });

  it('validate:320174-3399', () => {
    const result = validate('320174-3399');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:12345678', () => {
    const result = validate('12345678');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:530575-0299', () => {
    const result = validate('530575-0299');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // System IDs. 892350-1739 is the registry's own published example
  it('validate:892350-1739', () => {
    const result = validate('892350-1739');

    expect(result.isValid && result.compact).toEqual('8923501739');
    expect(result.isValid && result.isIndividual).toEqual(true);
    expect(result.isValid && result.isCompany).toEqual(false);
  });

  // Made-up values: the last digit of a system ID is random, not a century
  it.each(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'])(
    'validate: system IDs ending in %s',
    last => {
      expect(validate(`800000-000${last}`).isValid).toEqual(true);
      expect(validate(`999999-999${last}`).isValid).toEqual(true);
    },
  );

  it('validate:892350-173', () => {
    const result = validate('892350-173');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:892350-17A9', () => {
    const result = validate('892350-17A9');

    expect(result.error).toBeInstanceOf(InvalidFormat);
  });

  // 7 is the highest first digit of a dated number (day 31 + 40 = 71)
  it('validate:792350-1739', () => {
    const result = validate('792350-1739');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  // Official test numbers from Þjóðskrá without a calculated check digit (from 14 Dec 2026)
  it.each([
    '281191-3049',
    '020980-4299',
    '040404-4400',
    '100514-8220',
    '241219-8560',
    '300322-8340',
  ])('validate:%s (individual without check digit)', value => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(value.replace('-', ''));
    expect(result.isValid && result.isIndividual).toEqual(true);
  });
});
