import { validate, format } from './vat';
import { InvalidChecksum, InvalidFormat, InvalidLength } from '../exceptions';

describe('om/vat', () => {
  it('format:OM 1100 0060 83', () => {
    expect(format('OM 1100 0060 83')).toEqual('OM1100006083');
  });

  it.each([
    ['OM 1100 0060 83', 'OM1100006083'],
    ['om110000378x', 'OM110000378X'],
    ['OM1100002920', 'OM1100002920'],
    ['OM1100005523', 'OM1100005523'],
    ['OM1100006999', 'OM1100006999'],
    ['OM1100011333', 'OM1100011333'],
    ['OM1100012379', 'OM1100012379'],
    ['OM1100018164', 'OM1100018164'],
    ['OM1100019343', 'OM1100019343'],
    ['OM110002816X', 'OM110002816X'],
    ['OM1100038165', 'OM1100038165'],
    ['OM1100255952', 'OM1100255952'],
    ['OM1100355953', 'OM1100355953'],
    ['OM1100426520', 'OM1100426520'],
    ['OM1100426600', 'OM1100426600'],
    ['OM1100426619', 'OM1100426619'],
    ['OM1100426627', 'OM1100426627'],
    ['OM1100426707', 'OM1100426707'],
    ['OM1100426723', 'OM1100426723'],
    ['OM1100427603', 'OM1100427603'],
    ['OM1100455954', 'OM1100455954'],
    ['OM1200362117', 'OM1200362117'],
    ['OM1101006083', 'OM1101006083'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['OM110000608', InvalidLength], // too short
    ['1100006083', InvalidLength], // no prefix
    ['110000608312', InvalidFormat], // no prefix
    ['OM11000060AB', InvalidFormat], // letters
    ['OM1100006084', InvalidChecksum], // wrong check digit
    ['OM1100003780', InvalidChecksum], // X written as 0
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
