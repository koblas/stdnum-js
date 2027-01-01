import { validate, format } from './vat';
import {
  InvalidLength,
  InvalidChecksum,
  InvalidComponent,
} from '../exceptions';

describe('gb/vat', () => {
  it('format:GB 980 7806 84', () => {
    const result = format('GB 980 7806 84');

    expect(result).toEqual('980 7806 84');
  });

  it.each([
    ['GD100', 'GD100'],
    ['GB GD 100', 'GD100'],
    ['XI HA 500', 'HA500'],
  ])('format:%s has no space after the letters', (input, expected) => {
    expect(format(input)).toEqual(expected);
  });

  it('format:GB980780684001 puts a space before the branch identifier', () => {
    expect(format('GB980780684001')).toEqual('980 7806 84 001');
  });

  it('format:GD888810003 keeps its grouping', () => {
    expect(format('GD888810003')).toEqual('GD8 8881 0003');
  });

  it('validate:ZZ100', () => {
    const result = validate('ZZ100');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:GD600', () => {
    const result = validate('GD600');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:HA100', () => {
    const result = validate('HA100');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:GD100', () => {
    const result = validate('GD100');

    expect(result.isValid && result.compact).toEqual('GD100');
  });

  it('validate:GB 980 7806 84', () => {
    const result = validate('GB 980 7806 84');

    expect(result.isValid && result.compact).toEqual('980780684');
  });

  // Northern Ireland: the same number with XI instead of GB
  it.each(['XI 980 7806 84', 'XI980780684', 'xi980780684'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.isValid && result.compact).toEqual('980780684');
    },
  );

  it('format:XI 980 7806 84', () => {
    const result = format('XI 980 7806 84');

    expect(result).toEqual('980 7806 84');
  });

  it('validate:XI 802311781', () => {
    const result = validate('XI 802311781');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  it('validate:12345678', () => {
    const result = validate('12345678');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:802311781', () => {
    const result = validate('802311781');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  it('validate:GB340804329', () => {
    const result = validate('GB340804329');

    expect(result.isValid && result.compact).toEqual('340804329');
  });

  it('validate:GB346270013', () => {
    const result = validate('GB346270013');

    expect(result.isValid && result.compact).toEqual('346270013');
  });
});
