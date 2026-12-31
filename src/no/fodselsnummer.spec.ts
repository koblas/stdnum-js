import { validate, format } from './fodselsnummer';
import {
  InvalidLength,
  InvalidChecksum,
  InvalidComponent,
} from '../exceptions';

describe('no/fodselsnummer', () => {
  it('format:15108695088', () => {
    const result = format('15108695088');

    expect(result).toEqual('151086 95088');
  });

  test.each([
    '11111598403',
    '23114048690',
    '15108695088',
    // from norsk-validator
    '01010750160',
    '30042099941',
    '22052099424',
    '09062099345',
    '020161 26007',
  ])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid).toEqual(true);
  });

  test.each([
    '45014054018',
    // from norsk-validator
    '11111234567',
    '1234123456',
    '',
  ])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid).toEqual(false);
  });

  it('validate:151086 95088', () => {
    const result = validate('151086 95088');

    expect(result.isValid && result.compact).toEqual('15108695088');
  });

  it('validate:12345678', () => {
    const result = validate('12345678');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:15108695077', () => {
    const result = validate('15108695077');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });
});

// From 2032 on, new numbers have wider rules. All numbers here are made up, or
// are examples from the Norwegian Tax Administration
describe('no/fodselsnummer: rules from 2032', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const at = (date: string) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(date));
  };

  // The first check digit is 1, 2 or 3 higher than under the old rules
  const widerCheckDigit = [
    '30108299939', // example from the Tax Administration
    '30108299947',
    '30108299955',
    '70108299922', // D-number
  ];

  test.each(widerCheckDigit)('before 2032:%s', value => {
    at('2031-12-31T22:59:59Z');

    expect(validate(value).error).toBeInstanceOf(InvalidChecksum);
  });

  test.each(widerCheckDigit)('from 2032:%s', value => {
    at('2031-12-31T23:00:00Z');

    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(value);
  });

  // The serial number no longer shows the century: 800 was not used for 1960,
  // and a person born in 1935 can get 999
  test.each(['01016080000', '15053599998'])('century:%s', value => {
    at('2031-12-31T22:59:59Z');
    expect(validate(value).error).toBeInstanceOf(InvalidComponent);

    at('2031-12-31T23:00:00Z');
    expect(validate(value).isValid).toBe(true);
  });

  test.each([
    '15108695088',
    '30108299920', // example from the Tax Administration
  ])('old rules still valid:%s', value => {
    at('2031-12-31T22:59:59Z');
    expect(validate(value).isValid).toBe(true);

    at('2040-06-01T00:00:00Z');
    expect(validate(value).isValid).toBe(true);
  });

  // The first check digit is 4 higher, and a wrong second check digit
  test.each(['30108299963', '30108299938'])('from 2032:%s', value => {
    at('2032-01-02T12:00:00Z');

    expect(validate(value).error).toBeInstanceOf(InvalidChecksum);
  });

  // 31 April does not exist
  it('from 2032:31048299981', () => {
    at('2032-01-02T12:00:00Z');

    expect(validate('31048299981').error).toBeInstanceOf(InvalidComponent);
  });
});
