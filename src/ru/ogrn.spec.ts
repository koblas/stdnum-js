import { validate, format } from './ogrn';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('ru/ogrn', () => {
  it('format:1027700123450', () => {
    expect(format('1027700123450')).toEqual('1027700123450');
  });

  it.each([
    ['1027700123450', '1027700123450'],
    ['1 027700123450', '1027700123450'],
    ['304770012345674', '304770012345674'],
    ['1027700000020', '1027700000020'],
    ['304770000000042', '304770000000042'],
    ['5027700123457', '5027700123457'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['102770012345', InvalidLength], // 12 digits
    ['10277001234500', InvalidLength], // 14 digits
    ['102770012345A', InvalidFormat], // letter
    ['2027700123450', InvalidComponent], // later entry for a company
    ['404770012345671', InvalidComponent], // later entry for a sole trader
    ['1027700123451', InvalidChecksum], // wrong check digit
    ['304770012345675', InvalidChecksum], // wrong check digit
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
