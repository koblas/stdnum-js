/**
 * NACE (classification of economic activities in the European Union).
 *
 * A code is a section (one letter), a division (two digits), a group (three
 * digits) or a class (four digits), printed as A, 62, 62.1 and 62.10. National
 * versions add more digits, which aren't covered.
 *
 * Codes are checked against revision 2.1, in use since 2025. Codes that exist
 * only in revision 2.0, such as 62.01, are rejected. python-stdnum can also
 * check revision 2.0, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#314): Added.
 *
 * Source
 *   https://eur-lex.europa.eu/eli/reg/2006/1893/2025-01-01/eng
 *   https://www.cso.ie/en/media/csoie/methods/cars/NACE_Rev._2.1_Manual_and_Guidelines.pdf
 *     (Eurostat's manual, which the list below was taken from)
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, '.');
}

// Each group with the last digits of its classes: 011:123 is 01.11 to 01.13
const CLASSES = (
  '011:1234569 012:123456789 013:0 014:12345678 015:0 016:123 017:0 021:0 ' +
  '022:0 023:0 024:0 031:12 032:12 033:0 051:0 052:0 061:0 062:0 071:0 ' +
  '072:19 081:12 089:1239 091:0 099:0 101:123 102:0 103:129 104:12 105:12 ' +
  '106:12 107:123 108:1234569 109:12 110:1234567 120:0 131:0 132:0 133:0 ' +
  '139:1234569 141:0 142:12349 151:12 152:0 161:12 162:12345678 171:12 ' +
  '172:12345 181:1234 182:0 191:0 192:0 201:1234567 202:0 203:0 204:12 ' +
  '205:19 206:0 211:0 212:0 221:12 222:123456 231:12345 232:0 233:12 ' +
  '234:12345 235:12 236:123456 237:0 239:19 241:0 242:0 243:1234 ' +
  '244:123456 245:1234 251:12 252:12 253:0 254:0 255:123 256:123 ' +
  '259:12349 261:12 262:0 263:0 264:0 265:12 266:0 267:0 271:12 272:0 ' +
  '273:123 274:0 275:12 279:0 281:12345 282:123459 283:0 284:12 ' +
  '289:12345679 291:0 292:0 293:12 301:123 302:0 303:12 304:0 309:129 ' +
  '310:0 321:123 322:0 323:0 324:0 325:0 329:19 331:123456789 332:0 ' +
  '351:123456 352:1234 353:0 354:0 360:0 370:0 381:12 382:123 383:123 ' +
  '390:0 410:0 421:123 422:12 429:19 431:123 432:1234 433:12345 434:12 ' +
  '435:0 436:0 439:19 461:123456789 462:1234 463:123456789 464:123456789 ' +
  '465:0 466:1234 467:123 468:12345679 469:0 471:12 472:1234567 473:0 ' +
  '474:0 475:12345 476:12349 477:123456789 478:123 479:12 491:12 492:0 ' +
  '493:12349 494:12 495:0 501:0 502:0 503:0 504:0 511:0 512:12 521:0 ' +
  '522:123456 523:12 531:0 532:0 533:0 551:0 552:0 553:0 554:0 559:0 ' +
  '561:12 562:12 563:0 564:0 581:1239 582:19 591:1234 592:0 601:0 602:0 ' +
  '603:19 611:0 612:0 619:0 621:0 622:0 629:0 631:0 639:12 641:19 642:12 ' +
  '643:12 649:129 651:12 652:0 653:0 661:129 662:129 663:0 681:12 682:0 ' +
  '683:12 691:0 692:0 701:0 702:0 711:12 712:0 721:0 722:0 731:12 732:0 ' +
  '733:0 741:1234 742:0 743:0 749:19 750:0 771:12 772:12 773:123459 774:0 ' +
  '775:12 781:0 782:0 791:12 799:0 800:19 811:0 812:123 813:0 821:0 822:0 ' +
  '823:0 824:0 829:129 841:123 842:12345 843:0 851:0 852:0 853:123 854:0 ' +
  '855:1239 856:19 861:0 862:123 869:12345679 871:0 872:0 873:0 879:19 ' +
  '881:0 889:19 901:123 902:0 903:19 911:12 912:12 913:0 914:12 920:0 ' +
  '931:1239 932:19 941:12 942:0 949:129 951:0 952:123459 953:12 954:0 ' +
  '961:0 962:123 963:0 964:0 969:19 970:0 981:0 982:0 990:0'
).split(' ');

const CODES = new Set('ABCDEFGHIJKLMNOPQRSTUV');

CLASSES.forEach(entry => {
  const [group, last] = entry.split(':');

  CODES.add(group.slice(0, 2)).add(group);
  [...last].forEach(digit => CODES.add(`${group}${digit}`));
});

const impl: Validator = {
  name: 'Statistical Classification of Economic Activities',
  localName:
    'Nomenclature statistique des activités économiques dans la Communauté européenne',
  abbreviation: 'NACE',
  examples: ['6210', '621', '62', 'A'],
  formats: ['nn.nn', 'nn.n', 'nn', 'a'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 2).join('.');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length < 1 || value.length > 4) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^([A-Z]|\d{2,4})$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!CODES.has(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
      isCompany: false,
    };
  },
};

export const {
  name,
  localName,
  abbreviation,
  examples,
  formats,
  validate,
  format,
  compact,
} = impl;
