import { validate, format } from './rcs';
import { InvalidChecksum, InvalidFormat } from '../exceptions';

describe('fr/rcs', () => {
  it('format:RCS Nancy B323159715', () => {
    expect(format('RCS Nancy B323159715')).toEqual('RCS NANCY B 323 159 715');
  });

  it.each([
    ['RCS Nancy B 323 159 715', 'RCS NANCY B 323159715'],
    ['RCS  Nancy B323 159715', 'RCS NANCY B 323159715'],
    ['RCS Le Mans B 323 159 715', 'RCS LE MANS B 323159715'],
    ['RCS Saint-Étienne D 323.159.715', 'RCS SAINT-ÉTIENNE D 323159715'],
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it.each([
    ['RCSNancy B 323 159 715', InvalidFormat], // no space after RCS
    ['RCS NancyB 323 159 715', InvalidFormat], // no space before the letter
    ['RCS B 323 159 715', InvalidFormat], // no city
    ['RCS Nancy E 323 159 715', InvalidFormat], // unknown letter
    ['RCS Nancy B 323 159 71', InvalidFormat], // short SIREN
    ['RCS Nancy B 323 159 716', InvalidChecksum], // wrong check digit
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});

describe('fr/rcs holder', () => {
  it.each([
    ['A', true],
    ['B', false],
  ])('letter %s: individual is %s', (letter, individual) => {
    const result = validate(`RCS Nancy ${letter} 323 159 715`);

    expect(result.isValid && result.isIndividual).toBe(individual);
    expect(result.isValid && result.isCompany).toBe(!individual);
  });
});
