import { validate, format } from './unn';
import {
  InvalidChecksum,
  InvalidComponent,
  InvalidFormat,
  InvalidLength,
} from '../exceptions';

describe('sa/unn', () => {
  it('format:7000 018 668', () => {
    expect(format('7000 018 668')).toEqual('7000018668');
  });

  // Published by companies and by the Saudi Food and Drug Authority
  it.each([
    ['7000018668', '7000018668'],
    ['7001460414', '7001460414'],
    ['7001553622', '7001553622'],
    ['7001636179', '7001636179'],
    ['7001727523', '7001727523'],
    ['7005515833', '7005515833'],
    ['7007446607', '7007446607'],
    ['7010307739', '7010307739'],
    ['7015013696', '7015013696'],
    ['7015474534', '7015474534'],
    ['7016267200', '7016267200'], // check digit 0
    ['7016468113', '7016468113'],
    ['7026745898', '7026745898'],
    ['7041410163', '7041410163'],
    ['7051715295', '7051715295'],
    ['7053456294', '7053456294'],
    ['7000 018 668', '7000018668'],
    ['٧٠٠٠٠١٨٦٦٨', '7000018668'], // Arabic-Indic digits
  ])('validate:%s', (value, compact) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(compact);
  });

  it('is the number of a company', () => {
    expect(validate('7000018668')).toMatchObject({
      isIndividual: false,
      isCompany: true,
    });
  });

  it.each([
    ['700001866', InvalidLength], // too short
    ['70000186680', InvalidLength], // too long
    ['700001866A', InvalidFormat], // letter
    ['1000000008', InvalidComponent], // number of a person
    ['7000018669', InvalidChecksum], // wrong check digit
    ['7000016868', InvalidChecksum], // two digits swapped
  ])('rejects %s', (value, error) => {
    expect(validate(value).error).toBeInstanceOf(error);
  });
});
