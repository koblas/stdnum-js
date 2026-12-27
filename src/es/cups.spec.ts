import { validate, format } from './cups';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('es/cups', () => {
  it.each([
    ['ES1234123456789012JY', 'ES 1234 1234 5678 9012 JY'],
    ['ES1234123456789012JY1F', 'ES 1234 1234 5678 9012 JY 1F'],
  ])('format:%s', (value, formatted) => {
    expect(format(value)).toEqual(formatted);
  });

  it.each([
    ['ES 1234-123456789012-jy', 'ES1234123456789012JY'],
    ['ES 0987 5432 1098 7654 ZF', 'ES0987543210987654ZF'],
    ['ES 9750 2109 8765 4321 CQ 1 C', 'ES9750210987654321CQ1C'],
    ['ES 0999 1100 1234 5678 EK 1 X', 'ES0999110012345678EK1X'],
    ['ES9999876543210987SP', 'ES9999876543210987SP'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['ES 1234 1234 5678 901 JY', InvalidLength], // too short
    ['ES 1234 1234 5678 9012 JY 1', InvalidLength], // digit without letter
    ['FR 1234 1234 5678 9012 JY', InvalidComponent], // not Spain
    ['ES 1234 12X4 5678 9012 JY', InvalidFormat], // letter
    ['ES 1234 1234 5678 9012 JY 1T', InvalidFormat], // unknown kind of point
    ['ES 1234 1234 5678 9012 JY XF', InvalidFormat], // two letters at the end
    ['ES 1234 1234 5678 9012 XY', InvalidChecksum], // wrong check letters
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
