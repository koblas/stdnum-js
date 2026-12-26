import { validate } from './clabe';
import {
  InvalidLength,
  InvalidComponent,
  InvalidChecksum,
} from '../exceptions';

describe('mx/clabe', () => {
  it('validate:12345678901234567', () => {
    const result = validate('12345678901234567');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:000000000000000000', () => {
    const result = validate('000000000000000000');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:002115016003269411', () => {
    const result = validate('002115016003269411');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:00000000000000000a', () => {
    const result = validate('00000000000000000a');

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });

  it('validate:002010077777777779', () => {
    const result = validate('002010077777777779');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  it('validate:002010077777777771', () => {
    const result = validate('002010077777777771');

    expect(result.isValid && result.compact).toEqual('002010077777777771');
  });

  it('validate:032180000118359719', () => {
    const result = validate('032180000118359719');

    expect(result.isValid && result.compact).toEqual('032180000118359719');
  });

  it('validate:014027000005555558', () => {
    const result = validate('014027000005555558');

    expect(result.isValid && result.compact).toEqual('014027000005555558');
  });

  it('validate:014028000005555557', () => {
    const result = validate('014028000005555557');

    expect(result.isValid && result.compact).toEqual('014028000005555557');
  });

  it('validate:002010777777777770', () => {
    const result = validate('002010777777777770');

    expect(result.isValid && result.compact).toEqual('002010777777777770');
  });

  // Banks that joined after 2017; the account numbers are made up
  test.each([
    ['Mercado Pago', '722969000000000018'],
    ['Spin by OXXO', '728969000000000025'],
    ['Klar', '661180000000000039'],
    ['Hey Banco', '167580000000000049'],
  ])('validate:%s:%s', (_, value) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(value);
  });

  test.each([
    ['unknown bank', '200180000000000050'],
    ['unknown city', '722970000000000065'],
  ])('validate:%s:%s', (_, value) => {
    const result = validate(value);

    expect(result.error).toBeInstanceOf(InvalidComponent);
  });
});
