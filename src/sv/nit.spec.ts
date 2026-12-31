import { validate, format } from './nit';
import { InvalidLength, InvalidChecksum, InvalidFormat } from '../exceptions';

describe('sv/nit', () => {
  it('format:06140507071048', () => {
    const result = format('06140507071048');

    expect(result).toEqual('0614-050707-104-8');
  });

  it('validate:0614-050707-104-8', () => {
    const result = validate('0614-050707-104-8');

    expect(result.isValid && result.compact).toEqual('06140507071048');
  });

  it('validate:SV 0614-050707-104-8', () => {
    const result = validate('SV 0614-050707-104-8');

    expect(result.isValid && result.compact).toEqual('06140507071048');
  });

  it('validate:1234567890123', () => {
    const result = validate('1234567890123');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:0614-050707-104-0', () => {
    const result = validate('0614-050707-104-0');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  it('validate:0614-050707-001-1 (old NIT, sequential below 100)', () => {
    // Sequential '001' <= '100' must use the old-NIT weights
    const result = validate('0614-050707-001-1');

    expect(result.isValid && result.compact).toEqual('06140507070011');
  });

  it('validate:0614-060707-101-0 (new NIT, weighted sum divisible by 11)', () => {
    // Weighted sum % 11 === 0, so the check digit is (-0 % 11) % 10 = 0
    const result = validate('0614-060707-101-0');

    expect(result.isValid && result.compact).toEqual('06140607071010');
  });

  it('validate:0614-060707-101-1', () => {
    const result = validate('0614-060707-101-1');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // The DUI numbers are made up.
  it('format:000000000', () => {
    expect(format('000000000')).toEqual('00000000-0');
  });

  it('validate:00000000-0 (DUI)', () => {
    expect(validate('00000000-0')).toEqual({
      isValid: true,
      compact: '000000000',
      isIndividual: true,
      isCompany: false,
    });
  });

  it.each(['99999999-4', '99999996-0'])('validate:%s (DUI)', value => {
    expect(validate(value).isValid).toEqual(true);
  });

  it.each(['00000000-1', '99999999-8'])(
    'validate:%s (DUI bad check digit)',
    value => {
      expect(validate(value).error).toBeInstanceOf(InvalidChecksum);
    },
  );

  it('validate:00000000-A (DUI bad format)', () => {
    expect(validate('00000000-A').error).toBeInstanceOf(InvalidFormat);
  });
});
