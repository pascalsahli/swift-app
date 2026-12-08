// Kantone mit Link zur offiziellen Halterauskunft.
// Wo keine direkte Seite hinterlegt ist, wird eine Websuche nach der
// offiziellen Halterauskunft des Kantons geöffnet.
// Bitte bei Gelegenheit prüfen/ergänzen: https://www.halterauskunft.ch
window.CANTONS = {
  AG: { name: 'Aargau', url: 'https://www.ag.ch/de/dvi/strassenverkehr/fahrzeuge/auskunft_fahrzeugregister/auskunft_fahrzeugregister_1.jsp' },
  AI: { name: 'Appenzell Innerrhoden' },
  AR: { name: 'Appenzell Ausserrhoden' },
  BE: { name: 'Bern' },
  BL: { name: 'Basel-Landschaft', url: 'https://www.baselland.ch/politik-und-behorden/direktionen/sicherheitsdirektion/motorfahrzeugkontrolle/fahrzeugzulassung/halterauskunft' },
  BS: { name: 'Basel-Stadt', url: 'https://www.bs.ch/themen/mobilitaet/kontrollschilder/halterauskuenfte' },
  FR: { name: 'Freiburg' },
  GE: { name: 'Genf' },
  GL: { name: 'Glarus' },
  GR: { name: 'Graubünden' },
  JU: { name: 'Jura' },
  LU: { name: 'Luzern' },
  NE: { name: 'Neuenburg' },
  NW: { name: 'Nidwalden' },
  OW: { name: 'Obwalden' },
  SG: { name: 'St. Gallen', url: 'https://www.sg.ch/verkehr/strassenverkehr/kontrollschilder/eautoindex.html' },
  SH: { name: 'Schaffhausen' },
  SO: { name: 'Solothurn' },
  SZ: { name: 'Schwyz' },
  TG: { name: 'Thurgau' },
  TI: { name: 'Tessin' },
  UR: { name: 'Uri' },
  VD: { name: 'Waadt' },
  VS: { name: 'Wallis', url: 'https://www.vs.ch/de/web/scn/contact-recherche-detenteur' },
  ZG: { name: 'Zug' },
  ZH: { name: 'Zürich', url: 'https://www.zh.ch/de/mobilitaet/fahrzeuge-kontrollschilder/auskunft-fahrzeugregister.html' },
};
