import { validate } from './emso';
import * as jmbg from './jmbg';
import { InvalidChecksum } from '../exceptions';

describe('si/emso', () => {
  test.each([
    '0101006500006',
    '1211981500126',
    '1508995500237',
    '2001939010010',
    '2902932505526',
  ])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid).toEqual(true);
  });

  it('validate:0101006500007', () => {
    expect(validate('0101006500007').error).toBeInstanceOf(InvalidChecksum);
  });

  // Made up. The sum leaves a remainder of 1, so there is no check digit
  it('validate:0101990500020', () => {
    expect(validate('0101990500020').error).toBeInstanceOf(InvalidChecksum);
    expect(jmbg.validate('0101990500020').error).toBeInstanceOf(
      InvalidChecksum,
    );
  });
});
