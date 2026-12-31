import { validate, format } from './tin';
import { InvalidLength, InvalidChecksum, InvalidFormat } from '../exceptions';

describe('gh/tin', () => {
  it('format:C0000803561', () => {
    const result = format('C0000803561');

    expect(result).toEqual('C0000803561');
  });

  it('fvalidate:C0000803561', () => {
    const result = validate('C0000803561');

    expect(result.isValid && result.compact).toEqual('C0000803561');
  });

  test.each([
    'C0000803561',
    'C0002147866',
    'C001095242X',
    'C000366497X',
    'G0061140708',
    'V0003107108',
    'P0008816751',
  ])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid).toEqual(true);
  });

  // A letter inside the digits, with a check digit that matches when the
  // letter is ignored
  it('validate:C00008035C0', () => {
    const result = validate('C00008035C0');

    expect(result.error).toBeInstanceOf(InvalidFormat);
  });

  it('validate:C000080356', () => {
    const result = validate('C000080356');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:C0000803562', () => {
    const result = validate('C0000803562');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // Made up.
  it('format:GHA0000000000', () => {
    expect(format('GHA0000000000')).toEqual('GHA-000000000-0');
  });

  it('format:GHA00000000A', () => {
    expect(format('GHA00000000A')).toEqual('GHA-00000000-A');
  });

  it('validate:GHA-000000000-0', () => {
    expect(validate('GHA-000000000-0')).toEqual({
      isValid: true,
      compact: 'GHA0000000000',
      isIndividual: true,
      isCompany: false,
    });
  });

  it('validate:NGA-000000000-0', () => {
    // A foreigner, here from Nigeria
    expect(validate('NGA-000000000-0').isValid).toEqual(true);
  });

  it('validate:GHA-000000000-A', () => {
    expect(validate('GHA-000000000-A').isValid).toEqual(true);
  });

  it('validate:GHA-00000000-0', () => {
    expect(validate('GHA-00000000-0').isValid).toEqual(true);
  });

  it('validate:GHA-00000000A-0', () => {
    expect(validate('GHA-00000000A-0').error).toBeInstanceOf(InvalidFormat);
  });

  it('validate:GHA-0000000000-0', () => {
    expect(validate('GHA-0000000000-0').error).toBeInstanceOf(InvalidLength);
  });
});

describe('gh/tin: person or company', () => {
  test.each([['Q0012345679', true, true]])(
    '%s',
    (value, isIndividual, isCompany) => {
      expect(validate(value)).toMatchObject({
        isValid: true,
        isIndividual,
        isCompany,
      });
    },
  );
});
