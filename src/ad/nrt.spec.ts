import { validate, compact, format } from './nrt';
import { InvalidLength, InvalidComponent } from '../exceptions';

describe('ad/nrt', () => {
  it('validate("U-132950-X")', () => {
    const result = validate('U-132950-X');

    expect(result.isValid && result.compact).toEqual('U132950X');
  });

  it('validate A123B', () => {
    const result = validate('A123B');
    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate("I 706193 G")', () => {
    const result = validate('I 706193 G');
    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate("A-700000-B")', () => {
    const result = validate('A-700000-B');
    expect(result.isValid && result.compact).toEqual('A700000B');
  });

  it('validate("L-799999-Z")', () => {
    const result = validate('L-799999-Z');
    expect(result.isValid && result.compact).toEqual('L799999Z');
  });

  it('validate("A-699999-B")', () => {
    const result = validate('A-699999-B');
    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate("L-800000-Z")', () => {
    const result = validate('L-800000-Z');
    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('format("D059888N")', () => {
    expect(format('D059888N')).toEqual('D-059888-N');
  });

  it('validate("U-132950-X")', () => {
    expect(() => validate('U-132950-X')).not.toThrow();
  });

  it('isValid("U-132950-X")', () => {
    // expect(isValid("U-132950-X")).toBeTruthy();
  });

  it('compact("U-132950-X")', () => {
    expect(compact('U-132950-X')).toEqual('U132950X');
  });
});

describe('ad/nrt: person or company', () => {
  test.each([
    ['F123456A', true, false],
    ['E799999A', false, true],
    ['E800000A', true, true],
    ['U132950X', false, true],
  ])('%s', (value, isIndividual, isCompany) => {
    expect(validate(value)).toMatchObject({
      isValid: true,
      isIndividual,
      isCompany,
    });
  });
});
