# [1.4.0](https://github.com/koblas/stdnum-js/compare/v1.3.8...v1.4.0) (2022-07-06)


### Bug Fixes

* update ad.nrt alpha validation logic ([90879da](https://github.com/koblas/stdnum-js/commit/90879dac7ba52e220ab74a9292bd5c82f6592906))


### Features

* add de.svnr support ([ee03c72](https://github.com/koblas/stdnum-js/commit/ee03c72e62254c488e5ae3f889b1ee8c823b2cc4))

## [1.20.3](https://github.com/koblas/stdnum-js/compare/v1.20.2...v1.20.3) (2027-01-02)


### Bug Fixes

* **ca/gst, ro/cif:** format numbers like ca/bn and ro/cnp ([#421](https://github.com/koblas/stdnum-js/issues/421)) ([36c7c33](https://github.com/koblas/stdnum-js/commit/36c7c3395f612d0341cf2fee094fecb3c312e1c5))
* **es/nif:** format company and K, L, M numbers like es/cif and es/dni ([#422](https://github.com/koblas/stdnum-js/issues/422)) ([57b3129](https://github.com/koblas/stdnum-js/commit/57b3129e57ed63e548b7dca76be9d9f9dc2b63b9))
* **es/nif:** format DNI and NIE numbers like es/dni and es/nie ([#418](https://github.com/koblas/stdnum-js/issues/418)) ([c74f06c](https://github.com/koblas/stdnum-js/commit/c74f06c704fd1092b1544702a4a92c09c3eebc7b))
* **in/gstin:** accept tax collector and tax deductor numbers ([#417](https://github.com/koblas/stdnum-js/issues/417)) ([3699682](https://github.com/koblas/stdnum-js/commit/36996821d0e5222d901b1a689a5168bdffa985db))
* **ro/cnp:** accept 29 February 2000 for residents ([#419](https://github.com/koblas/stdnum-js/issues/419)) ([58aec51](https://github.com/koblas/stdnum-js/commit/58aec519641cf6a2a14f0114713cc1d92fef75cb))

## [1.20.2](https://github.com/koblas/stdnum-js/compare/v1.20.1...v1.20.2) (2027-01-01)


### Bug Fixes

* **gb/vat:** format GD and HA numbers and the branch identifier correctly ([#415](https://github.com/koblas/stdnum-js/issues/415)) ([9497336](https://github.com/koblas/stdnum-js/commit/949733610bc79e5b4093ec16fa573cef7b1b0d09)), closes [#414](https://github.com/koblas/stdnum-js/issues/414)

## [1.20.1](https://github.com/koblas/stdnum-js/compare/v1.20.0...v1.20.1) (2027-01-01)


### Bug Fixes

* **fr/tva, mc/tva:** keep FR when it is the check characters ([#412](https://github.com/koblas/stdnum-js/issues/412)) ([d6dc9d2](https://github.com/koblas/stdnum-js/commit/d6dc9d2a7b80b5fd39d0a719b4d36bb54eb5d888))

## [1.20.0](https://github.com/koblas/stdnum-js/compare/v1.19.1...v1.20.0) (2026-12-31)


### Features

* reject the wrong kind of holder in validatePerson and validateEntity ([#399](https://github.com/koblas/stdnum-js/issues/399)) ([e0a2be5](https://github.com/koblas/stdnum-js/commit/e0a2be560c233b0b619671845c800b2acff1b0f5))


### Bug Fixes

* **ad/nrt:** tell people and companies apart in E numbers ([#381](https://github.com/koblas/stdnum-js/issues/381)) ([669547f](https://github.com/koblas/stdnum-js/commit/669547f216ec2f6e0687d3d9d62a6d56da41dd22))
* **ao/nif:** only say company for numbers starting with 5 ([#384](https://github.com/koblas/stdnum-js/issues/384)) ([63f9977](https://github.com/koblas/stdnum-js/commit/63f9977b04db44eb0ed8c6feaae74b705fa44df0))
* **az/pin:** accept real PINs of 7 letters and digits ([#360](https://github.com/koblas/stdnum-js/issues/360)) ([468158d](https://github.com/koblas/stdnum-js/commit/468158dc067437331b9744f868c405aa4aee9cde))
* **bo/ci:** accept the number without a department ([#377](https://github.com/koblas/stdnum-js/issues/377)) ([b2a909e](https://github.com/koblas/stdnum-js/commit/b2a909e1edcb26fc9f824c9d8ff65023f6d609dd))
* **by/unp:** mark numbers with letters as a person ([#385](https://github.com/koblas/stdnum-js/issues/385)) ([3209c6d](https://github.com/koblas/stdnum-js/commit/3209c6d65a987819a2440f741bbff772b322c7ea))
* **cl/run:** mark the RUN as a person ([#386](https://github.com/koblas/stdnum-js/issues/386)) ([da71f06](https://github.com/koblas/stdnum-js/commit/da71f065713cd0b4d4afed908c508e5052ebe344))
* **cn/ric:** accept residence permits of people from Taiwan ([#372](https://github.com/koblas/stdnum-js/issues/372)) ([3710aac](https://github.com/koblas/stdnum-js/commit/3710aac9e70239ffac436a924950fb4aad9723f1))
* **cn/uscc:** accept codes starting with A, N or Y ([#373](https://github.com/koblas/stdnum-js/issues/373)) ([fd1fadb](https://github.com/koblas/stdnum-js/commit/fd1fadbd49e2eace4a45a96cda01106e888dffe6))
* correct misspelled and wrong validator names ([#378](https://github.com/koblas/stdnum-js/issues/378)) ([9f7d9da](https://github.com/koblas/stdnum-js/commit/9f7d9da7298624d8a8fd6766789e1e9013ebd7bf))
* **cr/cpj:** accept letters in the last six characters ([#380](https://github.com/koblas/stdnum-js/issues/380)) ([4af9a86](https://github.com/koblas/stdnum-js/commit/4af9a86646f4088708677e5dc81019625b0f70d0))
* **cz/dic, sn/ninea:** use made-up numbers in examples and tests ([#365](https://github.com/koblas/stdnum-js/issues/365)) ([624eb8c](https://github.com/koblas/stdnum-js/commit/624eb8cb91b71c96b469dad0bc5eb06a76dc92e9))
* **cz/rc:** reject impossible months ([#407](https://github.com/koblas/stdnum-js/issues/407)) ([af68ca6](https://github.com/koblas/stdnum-js/commit/af68ca60c11381be61c05901ef264e0cd7d80c2f))
* **de/idnr:** reject the same digit three times in a row ([#406](https://github.com/koblas/stdnum-js/issues/406)) ([ce02d31](https://github.com/koblas/stdnum-js/commit/ce02d310d842f412669511982c1ecc4d64b87676))
* **de/svnr:** accept month 00 when the birth date is not known ([#375](https://github.com/koblas/stdnum-js/issues/375)) ([5d06bfe](https://github.com/koblas/stdnum-js/commit/5d06bfee52aa4ce8d053e11eb3ef8c987b12d0d0))
* **ec/ruc:** tell people, companies and public bodies apart ([#395](https://github.com/koblas/stdnum-js/issues/395)) ([ede4a75](https://github.com/koblas/stdnum-js/commit/ede4a75d0d03a6584da348da88e80a2447851bd1))
* **es/nss:** accept numbers from Ceuta and Melilla ([#362](https://github.com/koblas/stdnum-js/issues/362)) ([176ed98](https://github.com/koblas/stdnum-js/commit/176ed9874d2a6e272a4a51dd512bbcf51ec1b7ae))
* find more numbers with validatePerson and validateEntity ([#396](https://github.com/koblas/stdnum-js/issues/396)) ([112b17a](https://github.com/koblas/stdnum-js/commit/112b17a9584bdfaacf917af176f71f9c5a6a1815))
* **fr/tva:** accept VAT numbers whose SIREN fails the Luhn check ([#404](https://github.com/koblas/stdnum-js/issues/404)) ([648e8fb](https://github.com/koblas/stdnum-js/commit/648e8fb097b70a1ac721a0fcfb3f3d9bb28b569b))
* **ie/pps:** accept the old Z suffix ([#405](https://github.com/koblas/stdnum-js/issues/405)) ([c52c864](https://github.com/koblas/stdnum-js/commit/c52c86472c06592a987d67209dbe92bd01f10983))
* **il/idnr, mk/edb, pl/regon, tr/tckimlik:** correct validator names ([#357](https://github.com/koblas/stdnum-js/issues/357)) ([a89013f](https://github.com/koblas/stdnum-js/commit/a89013f31688425b832d9b434fd0fe958f3c6cd1))
* **in/passport:** accept e-passports with two letters ([#368](https://github.com/koblas/stdnum-js/issues/368)) ([f8986f5](https://github.com/koblas/stdnum-js/commit/f8986f58d5c0ad2ffb4f0f12ae519b4436e16015))
* **jm/tin:** use the first digit to tell people and companies apart ([#389](https://github.com/koblas/stdnum-js/issues/389)) ([3a4d0f9](https://github.com/koblas/stdnum-js/commit/3a4d0f93d4eac2c0a3f84d8cfe4f41df5c2c7d4f))
* **kr/brn:** mark the business number of a person as a person ([#387](https://github.com/koblas/stdnum-js/issues/387)) ([506f34f](https://github.com/koblas/stdnum-js/commit/506f34f7d442783d09d9a4d0aca403b0b885e662))
* **lv/pvn:** accept new personal codes without a check digit ([#400](https://github.com/koblas/stdnum-js/issues/400)) ([14f9bd9](https://github.com/koblas/stdnum-js/commit/14f9bd970727aec63de2464a439e0786e39f8389))
* **lv/pvn:** accept personal codes starting with 33 to 39 ([#361](https://github.com/koblas/stdnum-js/issues/361)) ([490fe69](https://github.com/koblas/stdnum-js/commit/490fe69bbc0617719d67f836356ee4665930d0d4))
* mark numbers that people and companies share as both ([#383](https://github.com/koblas/stdnum-js/issues/383)) ([0296e18](https://github.com/koblas/stdnum-js/commit/0296e18920d6cc53173e6c89d7bd74398f80f74d))
* **md/idno:** reject numbers that do not start with 1 ([#397](https://github.com/koblas/stdnum-js/issues/397)) ([d1f04b0](https://github.com/koblas/stdnum-js/commit/d1f04b056f4b4143b1026b73b50cf2f009b9729f))
* **no/fodselsnummer:** accept the new numbers from 2032 on ([#409](https://github.com/koblas/stdnum-js/issues/409)) ([0927998](https://github.com/koblas/stdnum-js/commit/09279980ba1927cfa099f5cbd5676e5e6f6b0eaa))
* **no/kontonr:** stop marking bank accounts as a company ([#388](https://github.com/koblas/stdnum-js/issues/388)) ([8157fa1](https://github.com/koblas/stdnum-js/commit/8157fa1c424c2a6341fb9e98e1a815212f4dc9c0))
* **np/passport:** accept PA and BA with 7 digits ([#366](https://github.com/koblas/stdnum-js/issues/366)) ([2a58c33](https://github.com/koblas/stdnum-js/commit/2a58c330491a3cabf0786162e6f5db6b7680c2d4))
* **nz/bank:** correct the check digit for six banks ([#393](https://github.com/koblas/stdnum-js/issues/393)) ([17ffae2](https://github.com/koblas/stdnum-js/commit/17ffae2485c9719dda061d9c912dbadd8870f4c5))
* **pe/ruc:** tell people and companies apart ([#390](https://github.com/koblas/stdnum-js/issues/390)) ([bf62125](https://github.com/koblas/stdnum-js/commit/bf6212514c810bd936f9f687087bdff1ecb31123))
* **pk/ntn:** accept the CNIC of individuals ([#354](https://github.com/koblas/stdnum-js/issues/354)) ([8e69cb5](https://github.com/koblas/stdnum-js/commit/8e69cb5abfbc1b49bba9ac1b7c652959513ac2c4))
* **pk/ntn:** mark 7-digit numbers as person or company ([#394](https://github.com/koblas/stdnum-js/issues/394)) ([3551442](https://github.com/koblas/stdnum-js/commit/35514422024ed491d1c657751e1fe16e4ce76c97))
* **pt/nipc:** reject the numbers of people ([#398](https://github.com/koblas/stdnum-js/issues/398)) ([6ebc910](https://github.com/koblas/stdnum-js/commit/6ebc91082393387ce07d66fccbafad2198eca1cd))
* reject the wrong kind of holder in validatePerson and validateEntity ([e0a2be5](https://github.com/koblas/stdnum-js/commit/e0a2be560c233b0b619671845c800b2acff1b0f5))
* **ro/cif:** accept tax numbers starting with 9000 ([#376](https://github.com/koblas/stdnum-js/issues/376)) ([1bb280d](https://github.com/koblas/stdnum-js/commit/1bb280d0e2fc13b73c59482ba90fa38b5dcb36b7))
* **si/emso:** reject numbers that have no check digit ([#402](https://github.com/koblas/stdnum-js/issues/402)) ([8a68160](https://github.com/koblas/stdnum-js/commit/8a681602ac7b3d0e319b862030a3ff1233b35977))
* **sk/rc:** reject months and check digits that only Czechia uses ([#401](https://github.com/koblas/stdnum-js/issues/401)) ([48326dc](https://github.com/koblas/stdnum-js/commit/48326dc460e5710dd5ffe44ff60b3c3d60991da0))
* **sm/passport:** accept the letter O and six digits ([#369](https://github.com/koblas/stdnum-js/issues/369)) ([64ca915](https://github.com/koblas/stdnum-js/commit/64ca91512dc35644b17a64818212b843f26dc865))
* **sv/nit:** accept DUI numbers ([#353](https://github.com/koblas/stdnum-js/issues/353)) ([4ee99df](https://github.com/koblas/stdnum-js/commit/4ee99df467a7a60f429e897d56a9d2a6cf7c43c7))
* **th/tin:** mark numbers starting with 0991 as a person ([#391](https://github.com/koblas/stdnum-js/issues/391)) ([f26a439](https://github.com/koblas/stdnum-js/commit/f26a439bbc16b825dcff0c48c62c6d0e3c9d0ab4))
* **tw, in:** check personal and company numbers in the right lookup ([#359](https://github.com/koblas/stdnum-js/issues/359)) ([8e024b9](https://github.com/koblas/stdnum-js/commit/8e024b9cc55ce90f8e0d9f465a68392c2831d64e))
* **tz/passport:** accept three letters and six digits ([#367](https://github.com/koblas/stdnum-js/issues/367)) ([39657a5](https://github.com/koblas/stdnum-js/commit/39657a518dd976f352eb9e8c58e448bce4276565))
* **ve/rif:** accept the letter C for communes and councils ([#374](https://github.com/koblas/stdnum-js/issues/374)) ([a43dbb1](https://github.com/koblas/stdnum-js/commit/a43dbb131461b452e28991e5a50602f5bf2a052f))
* **ve/rif:** mark numbers starting with P as a person ([#392](https://github.com/koblas/stdnum-js/issues/392)) ([7e87364](https://github.com/koblas/stdnum-js/commit/7e8736429656ac6dfb235780716c2d1c4e704e4f))
* **vn/passport:** accept a letter and 8 digits ([#364](https://github.com/koblas/stdnum-js/issues/364)) ([74710a6](https://github.com/koblas/stdnum-js/commit/74710a616dbfb8d9c75bce358f6dfbabd3a55f6f))
* **za/idnr:** accept ID numbers of refugees ([#363](https://github.com/koblas/stdnum-js/issues/363)) ([c6ab0d1](https://github.com/koblas/stdnum-js/commit/c6ab0d194d63961fc2a00b52872a6e8417a9a3e3))

## [1.19.1](https://github.com/koblas/stdnum-js/compare/v1.19.0...v1.19.1) (2026-12-30)


### Bug Fixes

* **ca/bn, ca/gst:** accept charity and other program accounts, require RT for GST ([#349](https://github.com/koblas/stdnum-js/issues/349)) ([b33a5ec](https://github.com/koblas/stdnum-js/commit/b33a5ecf2cc04f3c3d2bb7a15371c7dae04235b6))

## [1.19.0](https://github.com/koblas/stdnum-js/compare/v1.18.2...v1.19.0) (2026-12-30)


### Features

* **ae:** add the United Arab Emirates (eid, tin, vat) ([#339](https://github.com/koblas/stdnum-js/issues/339)) ([e2ee230](https://github.com/koblas/stdnum-js/commit/e2ee230e71b323191e6c20897941bdeed413f12f))
* **kw:** add Kuwait (civilid, tin) ([#340](https://github.com/koblas/stdnum-js/issues/340)) ([98f8ea2](https://github.com/koblas/stdnum-js/commit/98f8ea242299c27ea27948ee7ec186d60082089c))
* **qa:** add Qatar's tax identification number and QID (tin, qid) ([#345](https://github.com/koblas/stdnum-js/issues/345)) ([e2c2dde](https://github.com/koblas/stdnum-js/commit/e2c2dde1658e3dbcc799632b97aabaf755862eb1))
* **sa:** add Saudi Arabia (nin, unn, vat) ([#334](https://github.com/koblas/stdnum-js/issues/334)) ([9dc8c64](https://github.com/koblas/stdnum-js/commit/9dc8c647f7e2433e3d249b1b2d5b3e5f855857e7))


### Bug Fixes

* **gb/vat:** accept the XI prefix of Northern Ireland VAT numbers ([#333](https://github.com/koblas/stdnum-js/issues/333)) ([c4946f9](https://github.com/koblas/stdnum-js/commit/c4946f989c2a0558c06e73634dc1c8b7a3c49c52))
* **gh/tin:** accept Ghana Card PINs ([#337](https://github.com/koblas/stdnum-js/issues/337)) ([af30d88](https://github.com/koblas/stdnum-js/commit/af30d88a076226587b7b89b61f8dad63aa9de413))
* **gh/tin:** check Ghana TINs in validateEntity ([#343](https://github.com/koblas/stdnum-js/issues/343)) ([539628d](https://github.com/koblas/stdnum-js/commit/539628d210b6bb264cbfdbf256ed8f9456d3bbd6))

## [1.18.2](https://github.com/koblas/stdnum-js/compare/v1.18.1...v1.18.2) (2026-12-28)


### Bug Fixes

* **co/nit:** don't throw a TypeError when formatting an empty value ([#325](https://github.com/koblas/stdnum-js/issues/325)) ([197e922](https://github.com/koblas/stdnum-js/commit/197e92291e078f099281ec919218ad25fbba0e10))
* correct the names of five validators ([#329](https://github.com/koblas/stdnum-js/issues/329)) ([9f3a258](https://github.com/koblas/stdnum-js/commit/9f3a2589cf45302c6b470e57db0569ee244002ab))
* **pt/cc:** report a citizen card number as a person ([#328](https://github.com/koblas/stdnum-js/issues/328)) ([a76daee](https://github.com/koblas/stdnum-js/commit/a76daee04edae257867c07295071be4bd7362842))

## [1.18.1](https://github.com/koblas/stdnum-js/compare/v1.18.0...v1.18.1) (2026-12-28)


### Bug Fixes

* **gt/cui:** accept numbers from Sipacate and Petatán ([#321](https://github.com/koblas/stdnum-js/issues/321)) ([0d3b931](https://github.com/koblas/stdnum-js/commit/0d3b931e72c3a9e45c5281ae689a89e85a022d2d))
* **ng/tin:** accept the 13 digit Tax ID ([#320](https://github.com/koblas/stdnum-js/issues/320)) ([1423ec9](https://github.com/koblas/stdnum-js/commit/1423ec9ac3bfee72046710d4710d54e1a8a4bef1))
* **ng/tin:** accept the company TIN issued by FIRS ([#323](https://github.com/koblas/stdnum-js/issues/323)) ([2b879f7](https://github.com/koblas/stdnum-js/commit/2b879f70c5645e3960733e3ee04b00d60d5b3860))

## [1.18.0](https://github.com/koblas/stdnum-js/compare/v1.17.8...v1.18.0) (2026-12-27)


### Features

* add be/eid, es/cae, jp/in_, nl/identiteitskaartnummer, ru/ogrn and si/maticna ([#310](https://github.com/koblas/stdnum-js/issues/310)) ([d2cef69](https://github.com/koblas/stdnum-js/commit/d2cef69b1592724ce3b2a12ed195d4f69a3062ea))
* add be/ogm_vcs, de/leitweg, eu/excise, fr/rcs and sn/ninea ([#309](https://github.com/koblas/stdnum-js/issues/309)) ([422bf8f](https://github.com/koblas/stdnum-js/commit/422bf8ff2fc55e7fca1b36329ee477a3ff84a7ed))
* add gb/nhs, ch/esr, eu/eic and eu/nace ([#314](https://github.com/koblas/stdnum-js/issues/314)) ([e5cc301](https://github.com/koblas/stdnum-js/commit/e5cc301f081213620023fbcbaf2d437f132d3fc4))
* add gb/sedol, gb/upn, es/ccc and es/cups ([#315](https://github.com/koblas/stdnum-js/issues/315)) ([9aaee6e](https://github.com/koblas/stdnum-js/commit/9aaee6e094b14e0a0808eafa7a01aad3e5079aa6))
* add sk/ico, om/vat, ir/kodemelli and gen/upi ([#307](https://github.com/koblas/stdnum-js/issues/307)) ([e433b9b](https://github.com/koblas/stdnum-js/commit/e433b9bc752ac0dbffe583e922d16306bb031d9c))
* add the last 18 validators from python-stdnum ([#317](https://github.com/koblas/stdnum-js/issues/317)) ([1a323bf](https://github.com/koblas/stdnum-js/commit/1a323bf810fb2324189525f84ade53ade181127b))
* add us/rtn, cz/bankaccount, es/referenciacatastral and de/wkn ([#316](https://github.com/koblas/stdnum-js/issues/316)) ([f060a05](https://github.com/koblas/stdnum-js/commit/f060a0534769c16f3cdbff35d14f3c033e54571f))


### Bug Fixes

* **fi/hetu:** reject individual numbers 900 to 999 ([#312](https://github.com/koblas/stdnum-js/issues/312)) ([c8aea49](https://github.com/koblas/stdnum-js/commit/c8aea493e464c367d4a86d818cd121e33316c584))
* **is/kennitala:** accept personal numbers without a check digit ([#301](https://github.com/koblas/stdnum-js/issues/301)) ([43ba477](https://github.com/koblas/stdnum-js/commit/43ba4772719eea221c98a86883d57e6a72c00194))
* **is/kennitala:** accept system IDs starting with 8 or 9 ([#305](https://github.com/koblas/stdnum-js/issues/305)) ([a2cbf75](https://github.com/koblas/stdnum-js/commit/a2cbf75105ab6ffee75272b371abe1a15a6fa7ef))
* **nl/passport:** reject the letter O ([#311](https://github.com/koblas/stdnum-js/issues/311)) ([1352b68](https://github.com/koblas/stdnum-js/commit/1352b68d2bc9486984720a4344f707a859a64aff))
* **us/ssn:** correct the list of known sample numbers ([#319](https://github.com/koblas/stdnum-js/issues/319)) ([9cdc7a7](https://github.com/koblas/stdnum-js/commit/9cdc7a7c8f9beeeadd35c519838c3399b8f881cd))
* **us/ssn:** reject serial number 0000 ([#318](https://github.com/koblas/stdnum-js/issues/318)) ([a47991b](https://github.com/koblas/stdnum-js/commit/a47991bb5e2ae0209ebe420c112a05d84735eb57))
* **util:** ignore line breaks and spaces around a number ([#306](https://github.com/koblas/stdnum-js/issues/306)) ([b17fe72](https://github.com/koblas/stdnum-js/commit/b17fe72be91065a19ea0e275dae0db16880981a6))
* **vn/mst:** accept 12 digit personal identification numbers ([#308](https://github.com/koblas/stdnum-js/issues/308)) ([3c2b902](https://github.com/koblas/stdnum-js/commit/3c2b902fa7e2c4b62568ab76112834ba81ff42ef))

## [1.17.8](https://github.com/koblas/stdnum-js/compare/v1.17.7...v1.17.8) (2026-12-27)


### Bug Fixes

* **in/gstin:** accept state codes 38 (Ladakh) and 97 (Other Territory) ([#296](https://github.com/koblas/stdnum-js/issues/296)) ([1796407](https://github.com/koblas/stdnum-js/commit/17964077d4b65f73d0489a574ce268efe9bc410c))
* **sg/uen:** accept entity types EC, FS, HC, PW and VC ([#298](https://github.com/koblas/stdnum-js/issues/298)) ([f57c551](https://github.com/koblas/stdnum-js/commit/f57c5510061d9c7d6481fa6407aeb80bc9778c10))

## [1.17.7](https://github.com/koblas/stdnum-js/compare/v1.17.6...v1.17.7) (2026-12-26)


### Bug Fixes

* **sg/uen:** reject company numbers with a future year ([#294](https://github.com/koblas/stdnum-js/issues/294)) ([1d114f3](https://github.com/koblas/stdnum-js/commit/1d114f3c493f4b5b9f36cef22f22bba63d69b5ce))

## [1.17.6](https://github.com/koblas/stdnum-js/compare/v1.17.5...v1.17.6) (2026-12-26)


### Bug Fixes

* **al/nipt:** accept the birth months of women and foreign citizens, check the check letter ([#289](https://github.com/koblas/stdnum-js/issues/289)) ([a03cf89](https://github.com/koblas/stdnum-js/commit/a03cf899c419bc8850f3087922c0b1bd31894a83))
* **de/stnr:** keep the first digit of the state and accept separators in format() ([#288](https://github.com/koblas/stdnum-js/issues/288)) ([3279254](https://github.com/koblas/stdnum-js/commit/3279254ddb466f117e6b6489216ee1b8694e734e))
* **ec/ruc:** return all 13 digits as compact for natural-person RUCs ([#282](https://github.com/koblas/stdnum-js/issues/282)) ([08b55f1](https://github.com/koblas/stdnum-js/commit/08b55f179eb8562f55c6c281c20ac5ddaa142ff1))
* **es/nss:** leave out the leading 0 of the number in the checksum ([#290](https://github.com/koblas/stdnum-js/issues/290)) ([8d55cad](https://github.com/koblas/stdnum-js/commit/8d55cadd21076ea9981e84f457605c5531e0af95))
* **mx/clabe:** accept the banks and wallets that joined since 2017 ([#287](https://github.com/koblas/stdnum-js/issues/287)) ([f6371a6](https://github.com/koblas/stdnum-js/commit/f6371a66118df2c804038dfa860ce3f0433fbe11))
* **ph/tin:** accept four- and five-digit branch codes ([#286](https://github.com/koblas/stdnum-js/issues/286)) ([b8cc837](https://github.com/koblas/stdnum-js/commit/b8cc8376109ed364d7c190467f96b838eb7eb24f))
* **tw/ui:** accept the format used since 2021 ([#291](https://github.com/koblas/stdnum-js/issues/291)) ([35d04de](https://github.com/koblas/stdnum-js/commit/35d04debde613b6c48848273038f950e1815e3bb))

## [1.17.5](https://github.com/koblas/stdnum-js/compare/v1.17.4...v1.17.5) (2026-11-26)


### Bug Fixes

* **co/nit:** group format() digits from the right and keep a single check digit ([#274](https://github.com/koblas/stdnum-js/issues/274)) ([5fa7678](https://github.com/koblas/stdnum-js/commit/5fa7678bb604e4057848484a21efff66ce03fe7d))

## [1.17.4](https://github.com/koblas/stdnum-js/compare/v1.17.3...v1.17.4) (2026-11-20)


### Bug Fixes

* **nz/ird:** format 9-digit numbers as nnn-nnn-nnn ([#271](https://github.com/koblas/stdnum-js/issues/271)) ([a2cfc80](https://github.com/koblas/stdnum-js/commit/a2cfc808ca920b2e565a4f3061dc89a255fa659f))

## [1.17.3](https://github.com/koblas/stdnum-js/compare/v1.17.2...v1.17.3) (2026-11-20)


### Bug Fixes

* **nl/btw, se/personnummer:** return invalid for empty input instead of throwing ([#269](https://github.com/koblas/stdnum-js/issues/269)) ([b32eda8](https://github.com/koblas/stdnum-js/commit/b32eda8b3aa07a07872dbc72fefc5e82d4867766))

## [1.17.2](https://github.com/koblas/stdnum-js/compare/v1.17.1...v1.17.2) (2026-11-16)


### Bug Fixes

* **nz/ird:** raise the upper limit to 200,000,000 ([#266](https://github.com/koblas/stdnum-js/issues/266)) ([eaa1d11](https://github.com/koblas/stdnum-js/commit/eaa1d111d355f1cb61769809bd219272096f7f6c)), closes [#265](https://github.com/koblas/stdnum-js/issues/265)

## [1.17.1](https://github.com/koblas/stdnum-js/compare/v1.17.0...v1.17.1) (2026-11-12)


### Bug Fixes

* **in/pan:** set isIndividual from the PAN holder type ([#260](https://github.com/koblas/stdnum-js/issues/260)) ([c952ab2](https://github.com/koblas/stdnum-js/commit/c952ab288d30554090a827bddae3237b362192ae))

## [1.17.0](https://github.com/koblas/stdnum-js/compare/v1.16.0...v1.17.0) (2026-11-11)


### Features

* add examples and format patterns to validators ([#108](https://github.com/koblas/stdnum-js/issues/108)) ([#258](https://github.com/koblas/stdnum-js/issues/258)) ([3598e84](https://github.com/koblas/stdnum-js/commit/3598e84f3cbda37ca678b7676bc3cf213c2ed1cd))
* add validateVat ([#50](https://github.com/koblas/stdnum-js/issues/50)) ([#257](https://github.com/koblas/stdnum-js/issues/257)) ([22318d9](https://github.com/koblas/stdnum-js/commit/22318d98b076d3a183e2750dcbc0f19367eae68b))


### Bug Fixes

* **kr/rrn:** skip the check digit for alien registration numbers ([#256](https://github.com/koblas/stdnum-js/issues/256)) ([791779a](https://github.com/koblas/stdnum-js/commit/791779a0f8e8cf3093fe6591d11e4dec8b59646f))

## [1.16.0](https://github.com/koblas/stdnum-js/compare/v1.15.0...v1.16.0) (2026-11-10)


### Features

* **az/tin:** verify the VÖEN check digit ([#213](https://github.com/koblas/stdnum-js/issues/213)) ([8b42a39](https://github.com/koblas/stdnum-js/commit/8b42a39e8131992283b37cb2ba223d2b194f6661))
* **id/nik:** add Indonesian NIK validator ([5118e0e](https://github.com/koblas/stdnum-js/commit/5118e0e1298edc6ea93d16209523a016ca4804f7))
* **passport:** add passport number validators ([#175](https://github.com/koblas/stdnum-js/issues/175)) ([d246e0b](https://github.com/koblas/stdnum-js/commit/d246e0b93547748c0abcbcffbcd3d6046fde5a11))


### Bug Fixes

* **ad/nrt:** require A and L numbers to be in 700000-799999 ([#216](https://github.com/koblas/stdnum-js/issues/216)) ([69028e0](https://github.com/koblas/stdnum-js/commit/69028e0ee7d193ca2e8f6e187169db680d97ed7f))
* **at/vnr:** accept overflow dates and reject a leading 0 ([#248](https://github.com/koblas/stdnum-js/issues/248)) ([1731fcb](https://github.com/koblas/stdnum-js/commit/1731fcbd093f7939a78accfc088739242d0865e4))
* **az/tin:** restore a dropped leading zero on 9-digit numbers ([#226](https://github.com/koblas/stdnum-js/issues/226)) ([27372a1](https://github.com/koblas/stdnum-js/commit/27372a1c8835db907d79d7782dba02bb98c86570))
* **be/nn:** accept day 00 for an unknown day of birth ([#229](https://github.com/koblas/stdnum-js/issues/229)) ([0245556](https://github.com/koblas/stdnum-js/commit/02455563001c6bc161c1c7873727b54d883b62ba))
* **be/nn:** reject the BIS month offsets ([#228](https://github.com/koblas/stdnum-js/issues/228)) ([6ee3a65](https://github.com/koblas/stdnum-js/commit/6ee3a658ba16aeb2274b319a2d2a0250dd2d17bb))
* **be/vat:** require enterprise numbers to start with 0 or 1 ([#212](https://github.com/koblas/stdnum-js/issues/212)) ([8d1156e](https://github.com/koblas/stdnum-js/commit/8d1156ea91a3e59235e67db618a780ea4a8a58b5))
* **by/unp:** accept Cyrillic letters ([#237](https://github.com/koblas/stdnum-js/issues/237)) ([8e1db0f](https://github.com/koblas/stdnum-js/commit/8e1db0f7f566de5b85ed8b1f0517913759fe5896))
* **by/unp:** check the first two characters as python-stdnum does ([#235](https://github.com/koblas/stdnum-js/issues/235)) ([052b618](https://github.com/koblas/stdnum-js/commit/052b61897f5af55a14783e1df4939a698e4464ac))
* **ca/sin:** reject numbers starting with 0 or 8 ([#211](https://github.com/koblas/stdnum-js/issues/211)) ([69d35f7](https://github.com/koblas/stdnum-js/commit/69d35f72d039cd249a3316b734db538cf0981311))
* **ch/uid:** accept numbers without the CHE prefix ([#238](https://github.com/koblas/stdnum-js/issues/238)) ([1a7d3b4](https://github.com/koblas/stdnum-js/commit/1a7d3b4d6ca7b38b8debf60b224d8c0ae2cb5df4))
* **cn/ric:** check the province code ([#233](https://github.com/koblas/stdnum-js/issues/233)) ([e2eee80](https://github.com/koblas/stdnum-js/commit/e2eee80344af93af05e22f0522820a56b9b9456f))
* **cr/cr:** accept 11-digit numbers ([#224](https://github.com/koblas/stdnum-js/issues/224)) ([8750b22](https://github.com/koblas/stdnum-js/commit/8750b2218ba7dcce50dfc72e5916d8fa678fabf9))
* **cy/vat:** reject numbers starting with 12 ([#251](https://github.com/koblas/stdnum-js/issues/251)) ([410deb2](https://github.com/koblas/stdnum-js/commit/410deb2b8a82812ff59d00aff978565658009df3))
* **cz/rc:** accept 9-digit numbers from 1880 ([#242](https://github.com/koblas/stdnum-js/issues/242)) ([b1aa9d7](https://github.com/koblas/stdnum-js/commit/b1aa9d7fd70b54392bf729dc535a465d3d96b5a6))
* **de/stnr:** drop the IdNr digit-repetition rule ([#223](https://github.com/koblas/stdnum-js/issues/223)) ([79f38ac](https://github.com/koblas/stdnum-js/commit/79f38aca67c6c9cc3a24c10a86793cf9d5267ad5))
* **de/vat:** reject numbers starting with 0 ([#246](https://github.com/koblas/stdnum-js/issues/246)) ([87c5c00](https://github.com/koblas/stdnum-js/commit/87c5c00519e1780c6b161a21326564a0a9cfd719))
* **do/cedula:** accept numbers issued with a non-matching check digit ([#221](https://github.com/koblas/stdnum-js/issues/221)) ([d4cdd3e](https://github.com/koblas/stdnum-js/commit/d4cdd3ec243241a70a9c563e8ced885d2e977518))
* **do/ncf:** accept 19-digit NCFs starting with A or P ([#217](https://github.com/koblas/stdnum-js/issues/217)) ([dd82725](https://github.com/koblas/stdnum-js/commit/dd82725c90f7c027303032b1968cb7605771d184))
* **do/rnc:** accept numbers issued with a non-matching check digit ([#222](https://github.com/koblas/stdnum-js/issues/222)) ([806ec3a](https://github.com/koblas/stdnum-js/commit/806ec3afe9aa1725002f6ea36732715bccb94d84))
* **ee/ik:** check the birth date ([#230](https://github.com/koblas/stdnum-js/issues/230)) ([26462ae](https://github.com/koblas/stdnum-js/commit/26462ae95020d26616902f4a9d5c6191de5bb669))
* **es/nif:** require digits in K, L and M numbers ([#244](https://github.com/koblas/stdnum-js/issues/244)) ([57f98e8](https://github.com/koblas/stdnum-js/commit/57f98e8e59f6f3348ebeab240854b6c1620d03fa))
* **fi/hetu:** reject individual numbers 000 and 001 ([#227](https://github.com/koblas/stdnum-js/issues/227)) ([b32f4e6](https://github.com/koblas/stdnum-js/commit/b32f4e6e7023a41352f325498959509d3bc99e2d))
* **fr/siret:** accept dots as separators ([#239](https://github.com/koblas/stdnum-js/issues/239)) ([5aa97d4](https://github.com/koblas/stdnum-js/commit/5aa97d4f3aca59aebcec3acd088fa567e9662901))
* **gb/vat:** reject unknown prefixes on 5-character numbers ([#232](https://github.com/koblas/stdnum-js/issues/232)) ([2a6fea6](https://github.com/koblas/stdnum-js/commit/2a6fea635046e865b13c0a3f44a653da1839372c))
* **gh/tin:** reject letters in the digits ([#253](https://github.com/koblas/stdnum-js/issues/253)) ([08cfd61](https://github.com/koblas/stdnum-js/commit/08cfd61911fdb49c3c267505b20789f8d538d258))
* **id/npwp:** accept 16-digit NPWP numbers ([5118e0e](https://github.com/koblas/stdnum-js/commit/5118e0e1298edc6ea93d16209523a016ca4804f7))
* **id/npwp:** stop rejecting numbers with unlisted entity prefixes ([#218](https://github.com/koblas/stdnum-js/issues/218)) ([763b40b](https://github.com/koblas/stdnum-js/commit/763b40b498bad01b7fb484282c7d6cefb3bc6ff8))
* **is/kennitala:** require century digit 9 or 0 ([#252](https://github.com/koblas/stdnum-js/issues/252)) ([bc1c05d](https://github.com/koblas/stdnum-js/commit/bc1c05de22945fc4629505d1b9d97e9ab688c531))
* **it/aic:** require the BASE10 form to start with 0 ([#236](https://github.com/koblas/stdnum-js/issues/236)) ([3f5a7bf](https://github.com/koblas/stdnum-js/commit/3f5a7bf3f3e77a84effacca42e94ceb76f6fd2f8))
* **it/codicefiscale:** accept the 11-digit form for non-individuals ([#225](https://github.com/koblas/stdnum-js/issues/225)) ([d3bf840](https://github.com/koblas/stdnum-js/commit/d3bf8405c71b60c2d8ca0c914a308299e6a44aec))
* **it/codicefiscale:** check the birth date ([#231](https://github.com/koblas/stdnum-js/issues/231)) ([2baae42](https://github.com/koblas/stdnum-js/commit/2baae4272e48f68e358382f3473df1e052fe5dae))
* **mt/vat:** reject numbers starting with 0 ([#245](https://github.com/koblas/stdnum-js/issues/245)) ([b9e3a61](https://github.com/koblas/stdnum-js/commit/b9e3a61b92672c192415e8f48577e2d7fa76f18d))
* **mu/nid:** check the birth date ([#234](https://github.com/koblas/stdnum-js/issues/234)) ([a3fa014](https://github.com/koblas/stdnum-js/commit/a3fa014ccab3cf060c37a7309e4e92b85dcce165))
* **my/nric:** reject birth place code 70 ([#250](https://github.com/koblas/stdnum-js/issues/250)) ([cc0f8e8](https://github.com/koblas/stdnum-js/commit/cc0f8e868a09d1812e9d0f0e7550d0e20cd3b41a))
* **nl/btw:** reject an all-zero number or suffix ([#249](https://github.com/koblas/stdnum-js/issues/249)) ([156903e](https://github.com/koblas/stdnum-js/commit/156903e09ea550a7cd4cd5d513b4c654e10345f0))
* **nz/bank:** accept more separator layouts ([#240](https://github.com/koblas/stdnum-js/issues/240)) ([6885963](https://github.com/koblas/stdnum-js/commit/68859636b4aeaa2366942e62a6f1fb237b0dbd84))
* **nz/bank:** add branches from the current Payments NZ register ([#241](https://github.com/koblas/stdnum-js/issues/241)) ([4b592d9](https://github.com/koblas/stdnum-js/commit/4b592d97d8a6714799e015c904164856450fa0b3))
* **nz/ird:** reject numbers outside the issued range ([#254](https://github.com/koblas/stdnum-js/issues/254)) ([5fa5001](https://github.com/koblas/stdnum-js/commit/5fa5001427a8325855dfbfad9bf1157e17c2c11b))
* **si/ddv:** reject a leading 0 and check value 11 ([#247](https://github.com/koblas/stdnum-js/issues/247)) ([5dd20ea](https://github.com/koblas/stdnum-js/commit/5dd20ea0096b18a3a0e4ff5cb0beeebe08cf62f2))
* **sk/dph:** check the third digit, not the first ([#255](https://github.com/koblas/stdnum-js/issues/255)) ([ffd3692](https://github.com/koblas/stdnum-js/commit/ffd3692328e34c5fe90ca3814f8abd9050fc60cb))
* **uy/rut:** accept registration prefix 22 ([#210](https://github.com/koblas/stdnum-js/issues/210)) ([16818a3](https://github.com/koblas/stdnum-js/commit/16818a3f3438902a88e9c78155d88984f11a47cd))

## [1.15.0](https://github.com/koblas/stdnum-js/compare/v1.14.0...v1.15.0) (2026-11-08)


### Features

* add Bosnia and Herzegovina JIB/VAT and Bahrain VAT validators ([#208](https://github.com/koblas/stdnum-js/issues/208)) ([b9b3554](https://github.com/koblas/stdnum-js/commit/b9b35546662becc5e4531b2b5c34f83ba052b474)), closes [#15](https://github.com/koblas/stdnum-js/issues/15)
* add tax number validators for 10 countries ([#206](https://github.com/koblas/stdnum-js/issues/206)) ([230465d](https://github.com/koblas/stdnum-js/commit/230465d97a98daf0505ec5d4206b279f2ab5b702)), closes [#15](https://github.com/koblas/stdnum-js/issues/15)
* **am/tin:** verify the check digit ([#207](https://github.com/koblas/stdnum-js/issues/207)) ([56a1a12](https://github.com/koblas/stdnum-js/commit/56a1a1209cf5221ebd143066f51180933b642bcb)), closes [#15](https://github.com/koblas/stdnum-js/issues/15)
* **sc/tin:** verify the checksum ([#209](https://github.com/koblas/stdnum-js/issues/209)) ([4dc94d9](https://github.com/koblas/stdnum-js/commit/4dc94d93d2d892554c15bfb9127d948e0fb61aac)), closes [#15](https://github.com/koblas/stdnum-js/issues/15)
* **se/personnummer:** return the 12 digit form from compact() ([#205](https://github.com/koblas/stdnum-js/issues/205)) ([d7501a9](https://github.com/koblas/stdnum-js/commit/d7501a9046e201e52b62519271283cdec5bafa5c)), closes [#113](https://github.com/koblas/stdnum-js/issues/113) [#117](https://github.com/koblas/stdnum-js/issues/117)


### Bug Fixes

* **es/dni:** verify the check letter of K, L and M numbers ([#200](https://github.com/koblas/stdnum-js/issues/200)) ([becf45b](https://github.com/koblas/stdnum-js/commit/becf45bbb6813cee27a12393cc03f946aec20ef4)), closes [#51](https://github.com/koblas/stdnum-js/issues/51)
* **kr/rrn:** accept random-suffix numbers issued since October 2020 ([#202](https://github.com/koblas/stdnum-js/issues/202)) ([7170a29](https://github.com/koblas/stdnum-js/commit/7170a29cfe62bb861fca6f4e94c09c72e47f38c1)), closes [#134](https://github.com/koblas/stdnum-js/issues/134)

## [1.14.0](https://github.com/koblas/stdnum-js/compare/v1.13.1...v1.14.0) (2026-11-08)


### Features

* **ro/onrc:** support the new 14-character format ([#174](https://github.com/koblas/stdnum-js/issues/174)) ([17b932c](https://github.com/koblas/stdnum-js/commit/17b932cfe3529d44839762eb2308b2a1709c96f9))


### Bug Fixes

* **bg/vat:** accept 9-digit numbers whatever their first digit ([#172](https://github.com/koblas/stdnum-js/issues/172)) ([e8bfce7](https://github.com/koblas/stdnum-js/commit/e8bfce760e895c69a7b898356f67f0b50af8312a))
* **bg/vat:** check only the length of 10-digit numbers ([#173](https://github.com/koblas/stdnum-js/issues/173)) ([6b44eea](https://github.com/koblas/stdnum-js/commit/6b44eeaad041c78cbac5aaf4be2597f673087eb5))
* **cz/dic:** correct special 9-digit DIC check to match python-stdnum ([fd76d7e](https://github.com/koblas/stdnum-js/commit/fd76d7e93f2da5fbe8a3f46f9cb90b39e8669939)), closes [#164](https://github.com/koblas/stdnum-js/issues/164)
* **cz/dic:** correct special 9-digit DIC check to match python-stdnum (fixes [#164](https://github.com/koblas/stdnum-js/issues/164)) ([#169](https://github.com/koblas/stdnum-js/issues/169)) ([fd76d7e](https://github.com/koblas/stdnum-js/commit/fd76d7e93f2da5fbe8a3f46f9cb90b39e8669939))
* **dk/cvr:** reject numbers that start with 0 ([#171](https://github.com/koblas/stdnum-js/issues/171)) ([bc6e027](https://github.com/koblas/stdnum-js/commit/bc6e027fe84edb5abf343378066ad9178194e7cc))
* **ec/ruc:** do not enforce mod-11 check digit on company RUCs ([#168](https://github.com/koblas/stdnum-js/issues/168)) ([8ac9250](https://github.com/koblas/stdnum-js/commit/8ac9250825aafafe33b631ea59fa17d5adc68bb3))
* **lv/pvn:** accept personal codes without a birth date ([#198](https://github.com/koblas/stdnum-js/issues/198)) ([c2c87f2](https://github.com/koblas/stdnum-js/commit/c2c87f23f5724e9800514cb1be696da164d26604)), closes [#178](https://github.com/koblas/stdnum-js/issues/178)
* **mx/rfc:** do not enforce check digit, matching python-stdnum default ([fbb2ce4](https://github.com/koblas/stdnum-js/commit/fbb2ce4bad0885b8c756cc0e2d212a3efc75b22e))
* **mx/rfc:** do not enforce check digit, matching python-stdnum default behavior ([#163](https://github.com/koblas/stdnum-js/issues/163)) ([fbb2ce4](https://github.com/koblas/stdnum-js/commit/fbb2ce4bad0885b8c756cc0e2d212a3efc75b22e))
* **pe/cui:** allow a letter as the optional check digit ([#162](https://github.com/koblas/stdnum-js/issues/162)) ([725d57d](https://github.com/koblas/stdnum-js/commit/725d57dfe3eb1565c9fad402e340778a228216a7))
* **ro/cnp:** accept county codes 70 and 80-83 to match python-stdnum ([#170](https://github.com/koblas/stdnum-js/issues/170)) ([68bc26c](https://github.com/koblas/stdnum-js/commit/68bc26c2a58ff8843f66fa25e81abb6916f49d5c))

## [1.13.1](https://github.com/koblas/stdnum-js/compare/v1.13.0...v1.13.1) (2026-11-08)


### Bug Fixes

* **de/idnr:** enforce the repeated-digit rule ([#193](https://github.com/koblas/stdnum-js/issues/193)) ([51382ad](https://github.com/koblas/stdnum-js/commit/51382ad9d80b860a68a5a08703ec42780a318713)), closes [#177](https://github.com/koblas/stdnum-js/issues/177)
* **fr/siret, ec/ruc, be/nn, be/bis:** align checks with python-stdnum ([#196](https://github.com/koblas/stdnum-js/issues/196)) ([0614346](https://github.com/koblas/stdnum-js/commit/0614346e361203d0b55342e9a1f833e4582a33d1))
* include Anguilla (AI) in the stdnum object ([#192](https://github.com/koblas/stdnum-js/issues/192)) ([fa732ea](https://github.com/koblas/stdnum-js/commit/fa732eaaf77dffd9e758e9334c20a364eb4360b4))
* **py/ruc, cn/uscc, mu/nid:** accept check digit 0 ([#194](https://github.com/koblas/stdnum-js/issues/194)) ([c46afca](https://github.com/koblas/stdnum-js/commit/c46afca8179e7f29e59f52a2dc2afbfeffb681d7))

## [1.13.0](https://github.com/koblas/stdnum-js/compare/v1.12.6...v1.13.0) (2026-11-08)


### Features

* add exports map, sideEffects flag, and named country exports for tree-shaking ([#190](https://github.com/koblas/stdnum-js/issues/190)) ([a618bd6](https://github.com/koblas/stdnum-js/commit/a618bd65b02eef5cb94c9c95ed1cc62cad1176dc))

## [1.3.8](https://github.com/koblas/stdnum-js/compare/v1.3.7...v1.3.8) (2022-06-01)


### Bug Fixes

* fixed peru RUC checksum logic and added '16' in the first two digits allow list ([d0d5c89](https://github.com/koblas/stdnum-js/commit/d0d5c89c060d33f7918c9a7070b45412c4091edc))

## [1.3.7](https://github.com/koblas/stdnum-js/compare/v1.3.6...v1.3.7) (2022-05-18)


### Bug Fixes

* **ch_uid:** fix checksum for ch/uid ([2c3477c](https://github.com/koblas/stdnum-js/commit/2c3477c42e19e21378f5f887b306fed79b074aaa))

## [1.3.6](https://github.com/koblas/stdnum-js/compare/v1.3.5...v1.3.6) (2022-05-04)


### Bug Fixes

* **de_stnr:** disable STNR checksum checking ([726e7ac](https://github.com/koblas/stdnum-js/commit/726e7ac5df26e32709e6bdccdd63be696306cc80))

## [1.3.5](https://github.com/koblas/stdnum-js/compare/v1.3.4...v1.3.5) (2022-03-16)


### Bug Fixes

* **uy:** fix checksum for RUT in Uruguay ([72463d8](https://github.com/koblas/stdnum-js/commit/72463d867fe655f96381632dace3f88184c3ee74))

## [1.3.4](https://github.com/koblas/stdnum-js/compare/v1.3.3...v1.3.4) (2022-03-10)


### Bug Fixes

* **notes:** release notes update ([28f22bd](https://github.com/koblas/stdnum-js/commit/28f22bd77fb00f0b7dd61d84d0b7bfd457c7dce4))
