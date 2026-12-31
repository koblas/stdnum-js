import { validate, format } from './bank';
import { InvalidLength, InvalidChecksum } from '../exceptions';

describe('nz/bank', () => {
  it('format:01-902-0068389-00', () => {
    const result = format('01-902-0068389-00');

    expect(result).toEqual('01-0902-0068389-000');
  });

  it('validate:01-902-0068389-00', () => {
    const result = validate('01-902-0068389-00');

    expect(result.isValid && result.compact).toEqual('0109020068389000');
  });

  it('validate:01-902-0068389-000', () => {
    const result = validate('01-902-0068389-000');

    expect(result.isValid && result.compact).toEqual('0109020068389000');
  });

  it('validate:01 902 0068389 00', () => {
    const result = validate('01 902 0068389 00');

    expect(result.isValid && result.compact).toEqual('0109020068389000');
  });

  it('validate:01–902–0068389–00', () => {
    const result = validate('01–902–0068389–00');

    expect(result.isValid && result.compact).toEqual('0109020068389000');
  });

  it('validate:01-0902-0068-389-00', () => {
    const result = validate('01-0902-0068-389-00');

    expect(result.isValid && result.compact).toEqual('0109020068389000');
  });

  it('validate:010902006838900', () => {
    const result = validate('010902006838900');

    expect(result.isValid && result.compact).toEqual('0109020068389000');
  });

  // Branches from the Payments NZ bank branch register
  it('validate:0220371234560000', () => {
    const result = validate('0220371234560000');

    expect(result.isValid && result.compact).toEqual('0220371234560000');
  });

  it('validate:0420161234560000', () => {
    const result = validate('0420161234560000');

    expect(result.isValid && result.compact).toEqual('0420161234560000');
  });

  it('validate:1051651234560000', () => {
    const result = validate('1051651234560000');

    expect(result.isValid && result.compact).toEqual('1051651234560000');
  });

  it('validate:0588841234560000', () => {
    const result = validate('0588841234560000');

    expect(result.isValid && result.compact).toEqual('0588841234560000');
  });

  it('validate:123478', () => {
    const result = validate('123478');

    expect(result.error).toBeInstanceOf(InvalidLength);
  });

  it('validate:01-902-0068388-00', () => {
    const result = validate('01-902-0068388-00');

    expect(result.error).toBeInstanceOf(InvalidChecksum);
  });

  // Example 3 of the Inland Revenue specification, then made-up numbers. These
  // banks add the digits of each product.
  it.each([
    '2626000320871032',
    '2626001234500000',
    '2821001234500000',
    '2921501234500000',
    '0900001234508000',
  ])('validate:%s', value => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(value);
  });

  it('validate:8888001234560000', () => {
    const result = validate('8888001234560000');

    expect(result.isValid && result.compact).toEqual('8888001234560000');
  });

  // Bank 31 has no check digit
  it.each(['3128251234560000', '3128251234561000'])('validate:%s', value => {
    expect(validate(value).isValid).toEqual(true);
  });

  it.each([
    '0588841234561000',
    '8888001234561000',
    '2626001234503000',
    '2821001234503000',
    '2921501234503000',
    '0900001234502000',
  ])('validate:%s has a wrong check digit', value => {
    expect(validate(value).error).toBeInstanceOf(InvalidChecksum);
  });
});
