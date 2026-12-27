import { validate, format } from './leitweg';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('de/leitweg', () => {
  it('format:991-03730-19', () => {
    expect(format('991-03730-19')).toEqual('991-03730-19');
  });

  it.each([
    ['08315033-eschbach6626-66', '08315033-ESCHBACH6626-66'],
    ['16066069-0001-38', '16066069-0001-38'],
    ['13-L75810002000-60', '13-L75810002000-60'],
    ['057660004004-31001-55', '057660004004-31001-55'],
    ['991-03730-19', '991-03730-19'],
    ['992-90009-96', '992-90009-96'],
    ['08315033-ESCHBACH6626-66', '08315033-ESCHBACH6626-66'],
    ['09274154-NFH-05', '09274154-NFH-05'],
    ['05370032-WDF5271-06', '05370032-WDF5271-06'],
    ['09778137-ETTRINGEN868331262-55', '09778137-ETTRINGEN868331262-55'],
    ['08325024-787394066-26', '08325024-787394066-26'],
    ['15088205-LEUNA6877-16', '15088205-LEUNA6877-16'],
    ['09471131-GDEFD96158-46', '09471131-GDEFD96158-46'],
    [
      '09780119-RATHAUSDIETMANNSRIED7247-90',
      '09780119-RATHAUSDIETMANNSRIED7247-90',
    ],
    ['09176111-ADELSCHLAG-11', '09176111-ADELSCHLAG-11'],
    ['09274193-WHM-62', '09274193-WHM-62'],
    ['09177127-GEMEINDELENGDORF-24', '09177127-GEMEINDELENGDORF-24'],
    ['09176122-EGWEIL-38', '09176122-EGWEIL-38'],
    ['06533010-L357921748-84', '06533010-L357921748-84'],
    ['09176149-NASSENFELS-39', '09176149-NASSENFELS-39'],
    ['09177131-NEUCHING-08', '09177131-NEUCHING-08'],
    ['04011000-1234512345-06', '04011000-1234512345-06'],
    ['99-92', '99-92'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['9-05', InvalidLength], // too short
    ['1-03730-19', InvalidFormat], // one-digit first part
    ['991--35', InvalidFormat], // empty middle part
    ['55-55-20', InvalidComponent], // unknown state
    ['992-90009-97', InvalidChecksum], // wrong check digits
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
