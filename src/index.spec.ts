import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as lib from './index';

// Every country module imported by index.ts must be reachable both as a
// named export and through the `stdnum` object (AI was once missing from it).

const source = readFileSync(join(__dirname, 'index.ts'), 'utf8');
const imported = [
  ...source.matchAll(/import \* as (\w+) from '\.\/[a-z]+'/g),
].map(m => m[1]);
const named = lib as unknown as Record<string, unknown>;

describe('index exports', () => {
  it('finds the country imports', () => {
    expect(imported.length).toBeGreaterThan(90);
  });

  it('lists the same countries in the stdnum object', () => {
    expect(Object.keys(lib.stdnum).sort()).toEqual([...imported].sort());
  });

  it.each(imported)('exports %s by name and in stdnum', code => {
    expect(named[code]).toBeDefined();
    expect(lib.stdnum[code]).toBe(named[code]);
  });

  it('validates an Anguilla TIN through stdnum.AI', () => {
    // Valid per src/ai/tin.spec.ts.
    expect(lib.stdnum.AI.tin.validate('12345-67890').isValid).toBe(true);
  });
});

describe('validateVat', () => {
  // Valid and invalid values are taken from the country specs.
  it.each([
    ['DE', 'DE136695976', lib.DE.vat], // src/de/vat.spec.ts
    ['FR', '40303265045', lib.FR.tva], // src/fr/tva.spec.ts
    ['CH', 'CHE-107.787.577 IVA', lib.CH.vat], // src/ch/vat.spec.ts, non-EU
  ])('accepts a valid %s VAT number', (country, value, validator) => {
    expect(lib.validateVat(country, value)).toEqual({
      checked: true,
      isValid: true,
      matchedValidators: [validator],
    });
  });

  it('rejects an invalid VAT number', () => {
    // Bad check digit, per src/fr/tva.spec.ts.
    expect(lib.validateVat('FR', '84 323 140 391')).toEqual({
      checked: true,
      isValid: false,
      matchedValidators: [],
    });
  });

  it('accepts a lowercase country code', () => {
    expect(lib.validateVat('de', 'DE136695976').isValid).toBe(true);
    expect(lib.validateVat('fr', '84 323 140 391')).toEqual({
      checked: true,
      isValid: false,
      matchedValidators: [],
    });
  });

  it('does not check an unknown country', () => {
    expect(lib.validateVat('XX', '40303265045')).toEqual({ checked: false });
    expect(lib.validateVat('XX', '40303265045')).toEqual(
      lib.validateEntity('XX', '40303265045'),
    );
  });

  it('does not check a country that has entity validators but no VAT entry', () => {
    // Valid US EIN, per src/us/ein.spec.ts.
    expect(lib.validateEntity('US', '123-45-6789').isValid).toBe(true);
    expect(lib.validateVat('US', '123-45-6789')).toEqual({ checked: false });
  });
});

describe('validateEntity', () => {
  it('checks a Ghana TIN', () => {
    // GH was once missing from entityValidators, so the result was
    // { checked: false }. Values per src/gh/tin.spec.ts.
    expect(lib.validateEntity('GH', 'C0000803561')).toEqual({
      checked: true,
      isValid: true,
      matchedValidators: [lib.GH.tin],
    });
    expect(lib.validateEntity('GH', 'C0000803562')).toEqual({
      checked: true,
      isValid: false,
      matchedValidators: [],
    });
  });
});

describe('person and entity lookup in Taiwan and India', () => {
  // Made-up values, or the examples of each validator
  it.each([
    ['TW', 'A123456789', lib.TW.natid],
    ['TW', '9000503', lib.TW.tax_code],
    ['IN', 'AAAPA1234A', lib.IN.pan],
  ])('finds the %s personal number %s', (cc, value, validator) => {
    expect(lib.validatePerson(cc, value)).toEqual({
      checked: true,
      isValid: true,
      matchedValidators: [validator],
    });
  });

  it('finds both forms of the Taiwanese UI number', () => {
    for (const value of lib.TW.ui.examples) {
      const result = lib.validatePerson('TW', value);

      expect(result.checked && result.matchedValidators).toContain(lib.TW.ui);
    }
  });

  it('does not take a Taiwanese company number for a person', () => {
    expect(lib.validatePerson('TW', '00501503').isValid).toBe(false);
    expect(lib.validateEntity('TW', '00501503').isValid).toBe(true);
  });

  it('finds an Indian GSTIN as an entity', () => {
    const gstin = lib.IN.gstin.examples?.[0] ?? '';

    expect(lib.validateEntity('IN', gstin)).toEqual({
      checked: true,
      isValid: true,
      matchedValidators: [lib.IN.gstin],
    });
  });
});

describe('validator names', () => {
  // Each of these was once misspelled or left as the template's placeholder.
  it.each([
    [lib.IL.idnr, 'Israeli Identity Number'],
    [lib.MK.edb, 'North Macedonia Tax Number'],
    [lib.PL.regon, 'Polish Statistical Identification Number'],
    [lib.TR.tckimlik, 'Turkish Identification Number'],
  ])('is spelled right: %#', (validator, name) => {
    expect(validator.name).toBe(name);
  });

  // The text itself matters here, so each corrected value is written out.
  it.each([
    [lib.SM.coe.localName, 'Codice Operatore Economico'],
    [lib.EE.kmkr.localName, 'Käibemaksukohustuslase Number'],
    [lib.EE.registrikood.name, 'Estonian Organization Registration Code'],
    [lib.SK.ico.name, 'Slovak Organization Identifier'],
    [lib.MA.ice.localName, "Identifiant Commun de l'Entreprise"],
    [lib.MA.ice9.localName, "Numéro d'Entreprise"],
    [lib.PY.ruc.localName, 'Registro Único de Contribuyentes'],
    [lib.PY.cedula.localName, 'Cédula de Identidad Civil'],
    [lib.DO.cedula.localName, 'Cédula'],
    [lib.GN.nifp.name, 'Guinea Tax Number'],
    [lib.GN.nifp.localName, "Numéro d'Identification Fiscale Permanent"],
    [lib.LT.pvm.localName, 'Pridėtinės Vertės Mokesčio Mokėtojo Kodas'],
    [lib.LV.pvn.localName, 'Pievienotās Vērtības Nodokļa Reģistrācijas Numurs'],
    [lib.AZ.pin.localName, 'Fərdi İdentifikasiya Nömrəsi'],
    [lib.CA.gst.name, 'Goods and Services Tax Number'],
    [lib.CA.gst.localName, 'Goods and Services Tax Number'],
    [lib.CA.bc_bhn.abbreviation, 'BC PHN'],
    [lib.IN.vid.abbreviation, 'VID'],
    [lib.BE.vat.abbreviation, 'BTW, MwSt'],
    [lib.TW.ubn.name, 'Taiwanese Unified Business Number'],
    [lib.TW.ubn.localName, '統一編號'],
    [lib.TW.ban.name, 'Taiwanese Business Administration Number'],
    [lib.BG.egn.name, 'Bulgarian Personal Identity Code'],
    [lib.HR.passport.localName, 'Hrvatska putovnica'],
    [lib.IE.passport.localName, 'Pas Éireannach'],
    [lib.AL.passport.localName, 'Pasaportë shqiptare'],
    [lib.AF.passport.localName, 'د افغانستان پاسپورټ'],
    [lib.AM.passport.localName, 'Հայաստանի անձնագիր'],
    [lib.KH.passport.localName, 'លិខិតឆ្លងដែនកម្ពុជា'],
    [lib.LA.passport.localName, 'ໜັງສືຜ່ານແດນ'],
    [lib.LK.passport.localName, 'ශ්‍රී ලංකා ගමන් බලපත්‍රය'],
    [lib.MN.passport.localName, 'Монгол Улсын гадаад паспорт'],
    [lib.DE.stnr.abbreviation, 'St.-Nr.'],
    [lib.CL.run.localName, 'Rol Único Nacional'],
    [lib.CL.rut.localName, 'Rol Único Tributario'],
    [lib.ME.jmbg.localName, 'Јединствени матични број грађана'],
    [lib.FI.alv.localName, 'Arvonlisäveronumero, Mervärdesskattenummer'],
  ])('is corrected: %#', (actual, expected) => {
    expect(actual).toBe(expected);
  });

  it('has no space at the start or end', () => {
    const spaced = Object.values(lib.stdnum)
      .flatMap(country => Object.values(country))
      .flatMap(v => [v.name, v.localName, v.abbreviation ?? ''])
      .filter(text => text !== text.trim());

    expect(spaced).toEqual([]);
  });

  it('has no placeholder left from bin/tmpl', () => {
    const left = Object.values(lib.stdnum)
      .flatMap(country => Object.values(country))
      .filter(v => v.name === 'NAME' || v.localName === 'NAME');

    expect(left).toEqual([]);
  });
});
