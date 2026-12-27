import { validate, format } from './hetu';
import {
  InvalidLength,
  InvalidChecksum,
  InvalidComponent,
} from '../exceptions';

describe('fi/hetu', () => {
  it('format:131052-308T', () => {
    const result = format('131052-308T');

    expect(result).toEqual('131052-308T');
  });

  it('validate:131052-308T', () => {
    const result = validate('131052-308T');

    expect(result.isValid && result.compact).toEqual('131052-308T');
  });

  test.each(['131022B3082', '131052X308T', '131052-308T'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.isValid).toEqual(true);
    },
  );

  it('validate:131052-002X', () => {
    const result = validate('131052-002X');

    expect(result.isValid && result.compact).toEqual('131052-002X');
  });

  it('validate:131052-001W', () => {
    const result = validate('131052-001W');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:131052-000V', () => {
    const result = validate('131052-000V');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:131052-899V (highest individual number)', () => {
    const result = validate('131052-899V');

    expect(result.isValid && result.compact).toEqual('131052-899V');
  });

  test.each(['131052-900W', '131052-9993', '131002A950L'])(
    'rejects test and temporary codes: %s',
    value => {
      const result = validate(value);

      expect(result.error).toBeInstanceOf(InvalidComponent);
    },
  );

  it('validate:12345678', () => {
    const result = validate('12345678');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:131052-308U', () => {
    const result = validate('131052-308U');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });
});
