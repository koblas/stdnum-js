import { validate, format } from './nipt';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('al/nipt', () => {
  it('format:AL J 91402501 L', () => {
    const result = format('AL J 91402501 L');

    expect(result).toEqual('J91402501L');
  });

  test.each(['I05101999I', 'K52224002A', 'L42307014K'])(
    'validate:%s',
    value => {
      const result = validate(value);

      expect(result.isValid).toEqual(true);
    },
  );

  it('validate:AL J 91402501 L', () => {
    const result = validate('AL J 91402501 L');

    expect(result.isValid && result.compact).toEqual('J91402501L');
  });

  it('validate:(AL) J 91402501L', () => {
    const result = validate('(AL) J 91402501L');

    expect(result.isValid && result.compact).toEqual('J91402501L');
  });

  it('validate:(AL) J 91402501', () => {
    const result = validate('(AL) J 91402501');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:Z 22218003 V', () => {
    const result = validate('Z 22218003 V');

    expect(result.error).toBeInstanceOf(InvalidFormat);
  });

  // The numbers below are made up. The serial numbers of the people are higher
  // than the number of births in a day.
  test.each([
    ['a man born on 31 July', 'H50731991O'],
    ['a woman born on 31 July', 'H55731992J'],
    ['a woman born on 31 December', 'H56231993E'],
    ['a foreign man born on 31 May', 'I03531994L'],
    ['a foreign woman born on 31 August', 'I08831995P'],
    ['a business registered in Tirana on 31 July', 'L21931005H'],
    ['a business registered elsewhere on 31 July', 'L23131104I'],
  ])('validate:%s', (_, value) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(value);
  });

  test.each([
    ['30 February', 'H50230996L'],
    ['32 July', 'H55732997I'],
  ])('validate:%s is not a date', (_, value) => {
    const result = validate(value);

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:only one check letter fits a business', () => {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

    expect(
      letters.filter(letter => validate(`J91402501${letter}`).isValid),
    ).toEqual(['L']);
    expect(validate('J91402501M').error).toBeInstanceOf(InvalidChecksum);
  });

  it('validate:a person can have the check letter used before 2010', () => {
    expect(validate('H56231993E').isValid).toEqual(true);
    expect(validate('H56231993T').isValid).toEqual(true);
    expect(validate('H56231993A').error).toBeInstanceOf(InvalidChecksum);
  });

  it('validate:remainder 0 is written as W or A', () => {
    expect(validate('L21815012W').isValid).toEqual(true);
    expect(validate('L21815012A').isValid).toEqual(true);
  });
});
