import { validate, format, compact } from './handelsregisternummer';
import { InvalidFormat } from '../exceptions';

// The numbers are made up
describe('de/handelsregisternummer', () => {
  it('format:HRB 11223 B, Berlin', () => {
    expect(format('HRB 11223 B, Berlin')).toEqual('BERLIN HRB 11223 B');
  });

  it('compact returns a value that it cannot read in upper case', () => {
    expect(compact('Aachen HRC 11223')).toEqual('AACHEN HRC 11223');
  });

  it.each([
    // registers
    ['Aachen HRA 11223', 'AACHEN HRA 11223'],
    ['Aachen HRB 1', 'AACHEN HRB 1'],
    ['Frankfurt/Oder GnR 11223', 'FRANKFURT/ODER GNR 11223'],
    ['Bad Homburg v.d.H. PR 11223', 'BAD HOMBURG V.D.H. PR 11223'],
    ['Aachen VR 112233', 'AACHEN VR 112233'],
    ['Aachen GsR 11223', 'AACHEN GSR 11223'],
    // spacing and order
    ['  aachen,   hrb11223 ', 'AACHEN HRB 11223'],
    ['Aachen , HRB 11223', 'AACHEN HRB 11223'],
    ['HRB 11223, Aachen', 'AACHEN HRB 11223'],
    ['HRB 11223 Aachen', 'AACHEN HRB 11223'],
    // letters after the number
    [
      'Berlin (Charlottenburg) HRB 11223B',
      'BERLIN (CHARLOTTENBURG) HRB 11223 B',
    ],
    ['HRB 11223 B, Charlottenburg', 'CHARLOTTENBURG HRB 11223 B'],
    ['Pinneberg GnR 1 IZ', 'PINNEBERG GNR 1 IZ'],
    // short words that belong to the court
    ['HRB 11223 Bad Homburg', 'BAD HOMBURG HRB 11223'],
    ['HRB 11223 B Bad Homburg', 'BAD HOMBURG HRB 11223 B'],
    ['HRB 11223 St Ingbert', 'ST INGBERT HRB 11223'],
    ['HRB 11223 St. Ingbert', 'ST. INGBERT HRB 11223'],
    ['HRB 11223 Hof', 'HOF HRB 11223'],
    ['HRB 11223 Ulm (Donau)', 'ULM (DONAU) HRB 11223'],
    // the word for a local court
    ['Amtsgericht München HRB 11223', 'MÜNCHEN HRB 11223'],
    ['AG München, HRB 11223', 'MÜNCHEN HRB 11223'],
    ['HRB 11223, Amtsgericht München', 'MÜNCHEN HRB 11223'],
    ['HRB 11223 AG München', 'MÜNCHEN HRB 11223'],
    // umlauts and ß
    ['Ko\u0308ln HRB 11223', 'KÖLN HRB 11223'],
    ['Koeln HRB 11223', 'KOELN HRB 11223'],
    ['Coesfeld HRB 11223', 'COESFELD HRB 11223'],
    ['Gießen HRB 11223', 'GIESSEN HRB 11223'],
    ['GIEẞEN HRB 11223', 'GIESSEN HRB 11223'],
    // courts that python-stdnum doesn't know
    ['Halle (Saale) HRB 11223', 'HALLE (SAALE) HRB 11223'],
    ['Karlsruhe HRB 11223', 'KARLSRUHE HRB 11223'],
    // registers that moved
    ['Paderborn früher Höxter HRB 9', 'PADERBORN FRÜHER HÖXTER HRB 9'],
    ['Paderborn fruher Höxter HRB 9', 'PADERBORN FRÜHER HÖXTER HRB 9'],
    ['HRB 9 Paderborn frueher Höxter', 'PADERBORN FRÜHER HÖXTER HRB 9'],
  ])('validate:%s', (value, expected) => {
    const result = validate(value);

    expect(result.isValid && result.compact).toEqual(expected);
    expect(compact(expected)).toEqual(expected);
  });

  it.each([
    [''],
    ['HRB 11223'], // no court
    ['HRB 11223 B'], // no court, only a letter
    ['Amtsgericht HRB 11223'], // no court
    ['Aachen 11223'], // no register
    ['Aachen HRC 11223'], // unknown register
    ['AachenHRB 11223'], // no space before the register
    ['Aachen HRB HRB 11223'], // register twice
    ['Aachen HRB'], // no number
    ['Aachen HRB 0'],
    ['Aachen HRB 011223'], // leading zero
    ['Aachen HRB 1122334'], // too long
    ['Aachen HRB 11 223'], // space in the number
    ['Aachen HRB 11223 BBBB'], // too many letters
    ['Aachen2 HRB 11223'], // digit in the court
    ['(Aachen) HRB 11223'],
    ['früher Höxter HRB 9'], // no current court
    ['Paderborn früher HRB 9'], // no old court
    ['Aachen früher Höxter früher Düren HRB 9'],
  ])('rejects %s', value => {
    expect(validate(value).error).toBeInstanceOf(InvalidFormat);
  });

  it('is an entity', () => {
    const result = validate('Aachen HRA 11223');

    expect(result.isValid && result.isIndividual).toBe(false);
    expect(result.isValid && result.isCompany).toBe(true);
  });
});
