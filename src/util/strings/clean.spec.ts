import { cleanUnicode } from './clean';

describe('clean', () => {
  it('basic', () => {
    expect(cleanUnicode('123', '2')[0]).toEqual('13');
  });

  it('unicode-9', () => {
    expect(cleanUnicode('\u{1D7FF}9')[0]).toEqual('99');
  });

  it('simple whitespace', () => {
    expect(cleanUnicode('8\t\xA08')[0]).toEqual('88');
  });

  it.each(['88\n', '\r\n88\r\n', ' 88 ', '\u{FEFF}88', '88\n-'])(
    'strips surrounding whitespace: %j',
    value => {
      expect(cleanUnicode(value, '-')[0]).toEqual('88');
    },
  );

  it('keeps line breaks and undeleted spaces inside the value', () => {
    expect(cleanUnicode('8\n8')[0]).toEqual('8\n8');
    expect(cleanUnicode('8 8', '')[0]).toEqual('8 8');
  });

  it('strips whitespace before the prefix', () => {
    expect(cleanUnicode('\nLV88', ' ', 'LV')[0]).toEqual('88');
  });
});
