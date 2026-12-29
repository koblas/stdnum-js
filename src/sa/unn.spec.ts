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

  // Banks in the Saudi Central Bank's list, one for each check digit
  it.each([
    ['7001472450', '7001472450'], // National Bank of Kuwait, check digit 0
    ['7001482681', '7001482681'], // Deutsche Bank
    ['7001514442', '7001514442'], // Alinma Bank
    ['7000025333', '7000025333'], // Banque Saudi Fransi
    ['7000102744', '7000102744'], // Al Rajhi Bank
    ['7001491195', '7001491195'], // Bank Muscat
    ['7001579536', '7001579536'], // Ziraat Bank
    ['7000025887', '7000025887'], // Saudi National Bank
    ['7000018668', '7000018668'], // Saudi Awwal Bank
    ['7000029889', '7000029889'], // Saudi Investment Bank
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
