import { validate, format } from './gstin';
import {
  InvalidLength,
  InvalidChecksum,
  InvalidComponent,
} from '../exceptions';

describe('in/gstin', () => {
  it('format:27AAPFU0939F1ZV', () => {
    const result = format('27AAPFU0939F1ZV');

    expect(result).toEqual('27AAPFU0939F1ZV');
  });

  it('fvalidate:27AAPFU0939F1ZV', () => {
    const result = validate('27AAPFU0939F1ZV');

    expect(result.isValid && result.compact).toEqual('27AAPFU0939F1ZV');
  });

  test.each(['27AAPFU0939F1ZV', '29AAGCB7383J1Z4'])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid).toEqual(true);
  });

  test.each([
    ['Ladakh', '38AAPFU0939F1ZS'],
    ['Other Territory', '97AAPFU0939F1ZO'],
  ])('validate %s: %s', (_, value) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(value);
  });

  it('validate:27AAPFU0939F1Z', () => {
    const result = validate('27AAPFU0939F1Z');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:27AAPFU0939F1Z0', () => {
    const result = validate('27AAPFU0939F1Z0');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // The numbers below are made up.
  test.each([
    ['tax collector', '27AAACZ9999Z1CN'],
    ['tax deductor with a PAN', '27AAAGZ9999Z1DD'],
    ['tax deductor with a TAN', '27ZZZZ99999Z1D7'],
  ])('validate %s: %s', (_, value) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(value);
  });

  test.each(['27AAAGZ9999Z1DE', '27ZZZZ99999Z1D8'])(
    'validate:%s (bad check character)',
    value => {
      expect(validate(value).error).toBeInstanceOf(InvalidChecksum);
    },
  );

  test.each(['27ZZZZ99999Z1C9', '27ZZZZ99999Z1ZY'])(
    'validate:%s (TAN without D)',
    value => {
      expect(validate(value).error).toBeInstanceOf(InvalidComponent);
    },
  );

  test.each(['27AAACZ9999Z1AR', '27AAAGZ9999Z0DE'])(
    'validate:%s (bad 13th or 14th character)',
    value => {
      expect(validate(value).error).toBeInstanceOf(InvalidComponent);
    },
  );
});
