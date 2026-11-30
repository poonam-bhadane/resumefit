/*
 * dictionary-office.js: office, reception and customer service pack.
 *
 * For office assistants, administrative staff, secretaries, receptionists and
 * customer service roles, plus the everyday "soft" skills these posts ask for.
 * English and German spellings.
 *
 * Same format as dictionary.js. Load this file AFTER dictionary.js and BEFORE
 * engine.js. Edit freely: one line is one skill.
 *
 * This pack was written from general knowledge of how these job posts are
 * worded. Someone who works in the field should read it once and fix anything
 * that sounds odd.
 */
(function (root) {
  'use strict';

  var OFFICE = 'Office & administration';
  var FRONT = 'Reception & customer service';
  var SOFT = 'Business & soft skills';

  function e(id, label, cat, aliases, de) {
    return { id: id, label: label, de: de || null, cat: cat, aliases: aliases };
  }

  var pack = [
    // ---- Office & administration -------------------------------------------------
    e('ms-office', 'Microsoft Office', OFFICE, ['Microsoft Office', 'MS Office', 'Office-Kenntnisse', 'Office-Anwendungen', 'Office-Programme', 'Microsoft Word', 'MS Word', 'PowerPoint', 'Outlook', 'Microsoft Outlook', 'OneNote'], 'MS Office'),
    e('correspondence', 'Business correspondence', OFFICE, ['Business correspondence', 'Correspondence', 'Korrespondenz', 'Geschäftskorrespondenz', 'Schriftverkehr', 'E-Mail-Korrespondenz', 'Email correspondence', 'Schriftliche Korrespondenz', 'Proofreading', 'Korrekturlesen', 'Texterstellung', 'Minutes', 'Minute taking', 'Protokolle', 'Protokollführung', 'Protokollerstellung', 'Meeting notes'], 'Korrespondenz und Protokolle'),
    e('calendar', 'Calendar & appointment management', OFFICE, ['Calendar management', 'Kalenderverwaltung', 'Kalenderführung', 'Terminkoordination', 'Terminplanung', 'Terminverwaltung', 'Scheduling', 'Appointment scheduling', 'Terminvereinbarung', 'Terminvergabe', 'Meeting coordination', 'Besprechungsorganisation', 'Terminmanagement'], 'Terminkoordination'),
    e('travel-expenses', 'Travel & expense handling', OFFICE, ['Travel arrangements', 'Travel organisation', 'Travel organization', 'Reiseplanung', 'Reiseorganisation', 'Reisemanagement', 'Dienstreisen', 'Travel booking', 'Reisebuchung', 'Reisekostenabrechnung', 'Travel expenses', 'Spesenabrechnung', 'Expense reports', 'Expense reporting', 'Reisekosten'], 'Reiseorganisation und Reisekostenabrechnung'),
    e('document-mgmt', 'Filing & document management', OFFICE, ['Filing', 'Ablage', 'Archivierung', 'Document management', 'Dokumentenmanagement', 'Dokumentenverwaltung', 'Aktenführung', 'Records management', 'Posteingang', 'Postausgang', 'Postbearbeitung', 'Mail handling', 'Digitale Ablage', 'Aktenablage'], 'Ablage und Dokumentenverwaltung'),
    e('data-entry', 'Data entry', OFFICE, ['Data entry', 'Dateneingabe', 'Datenpflege', 'Stammdatenpflege', 'Typing', 'Zehnfingersystem', '10-Finger-System', 'Zehn-Finger-System'], 'Dateneingabe und Datenpflege'),
    e('office-mgmt', 'Office management', OFFICE, ['Office management', 'Büroorganisation', 'Büromanagement', 'Bürokommunikation', 'Office administration', 'Bürotätigkeiten', 'Bürotätigkeit', 'Büroverwaltung', 'Sekretariat', 'Sekretariatsaufgaben', 'Secretarial', 'Administrative support', 'Administrative tasks', 'Verwaltungsaufgaben', 'Administrative duties', 'Sachbearbeitung', 'Administrative Tätigkeiten', 'Bürokraft', 'Bürokräfte', 'Back office', 'Backoffice', 'Büroassistenz', 'Office assistant'], 'Büroorganisation'),
    e('exec-assistant', 'Executive / team assistant', OFFICE, ['Executive assistant', 'Chefsekretariat', 'Management assistant', 'Assistenz der Geschäftsführung', 'Geschäftsführungsassistenz', 'Vorstandsassistenz', 'Personal assistant', 'Vorzimmer', 'Assistenz', 'Teamassistenz', 'Teamassistent'], 'Assistenz der Geschäftsführung'),
    e('supplies', 'Ordering & supplies', OFFICE, ['Ordering supplies', 'Office supplies', 'Bestellwesen', 'Materialbestellung', 'Büromaterial', 'Materialwirtschaft', 'Inventory management', 'Lagerverwaltung', 'Bestandsverwaltung', 'Einkauf', 'Beschaffung', 'Procurement', 'Purchasing', 'Bestellungen'], 'Bestellwesen und Einkauf'),
    e('hr-admin', 'HR administration', OFFICE, ['HR administration', 'Personalverwaltung', 'Personalsachbearbeitung', 'Personalwesen', 'Personalakten', 'Recruiting', 'Onboarding', 'Bewerbermanagement', 'Arbeitsverträge', 'Personnel administration', 'Applicant tracking', 'HR support', 'Personaladministration', 'Zeiterfassung', 'Time tracking'], 'Personalverwaltung'),
    e('events', 'Event organisation', OFFICE, ['Event organisation', 'Event organization', 'Veranstaltungsorganisation', 'Eventorganisation', 'Event management', 'Eventmanagement', 'Konferenzorganisation', 'Tagungsorganisation', 'Seminarorganisation', 'Meeting organisation', 'Meeting organization'], 'Veranstaltungsorganisation'),

    // ---- Reception & customer service ------------------------------------------
    e('reception', 'Reception', FRONT, ['Reception', 'Rezeption', 'Rezeptionskraft', 'Rezeptionskräfte', 'Rezeptionsmitarbeiter', 'Empfang', 'Front desk', 'Frontdesk', 'Empfangsdienst', 'Gästebetreuung', 'Guest reception', 'Besucherempfang', 'Visitor management', 'Besuchermanagement', 'Check-in', 'Empfangsbereich', 'Empfangsmitarbeiter', 'Rezeptionist', 'Receptionist', 'Empfangskraft', 'Concierge'], 'Empfang'),
    e('phone', 'Telephone handling', FRONT, ['Telefonzentrale', 'Switchboard', 'Telephone switchboard', 'Call handling', 'Anrufannahme', 'Telefonische Kundenbetreuung', 'Phone support', 'Telephone support', 'Telefonie', 'Telefonische Kommunikation', 'Telefondienst', 'Telefonische Beratung', 'Inbound calls', 'Eingehende Anrufe', 'Anrufweiterleitung', 'Call routing', 'Kundenanrufe', 'Telefonkontakt', 'Phone calls', 'Telefonate', 'Telefonat', 'Telefon'], 'Telefondienst'),
    e('customer-service', 'Customer service', FRONT, ['Customer service', 'Kundenservice', 'Kundenbetreuung', 'Customer support', 'Kundendienst', 'Customer care', 'Serviceorientierung', 'Service orientation', 'Kundenorientierung', 'Customer orientation', 'Customer focus', 'Kundenkontakt', 'Customer contact', 'Kundenanfragen', 'Customer inquiries', 'Customer enquiries', 'Kundenzufriedenheit', 'Customer satisfaction', 'Servicequalität', 'Gästeservice'], 'Kundenservice'),
    e('complaints', 'Complaint handling', FRONT, ['Complaint handling', 'Complaints handling', 'Reklamationsbearbeitung', 'Reklamationen', 'Reklamation', 'Beschwerdemanagement', 'Complaints management', 'Konfliktlösung', 'Conflict resolution', 'Deeskalation', 'De-escalation', 'Konfliktmanagement'], 'Reklamationsbearbeitung'),
    e('service-tools', 'Customer service tools', FRONT, ['Zendesk', 'Freshdesk', 'Service Cloud', 'Intercom', 'Live chat', 'Livechat', 'Chat support', 'Chat-Support'], 'Kundenservice-Tools'),
    e('access-control', 'Access control & visitors', FRONT, ['Zutrittskontrolle', 'Access control', 'Schlüsselverwaltung', 'Key management', 'Besucherausweise', 'Visitor badges', 'Besucherregistrierung', 'Visitor registration', 'Besucherliste'], 'Zutrittskontrolle'),

    // ---- Everyday soft skills -----------------------------------------------------
    e('discretion', 'Discretion & confidentiality', SOFT, ['Discretion', 'Diskretion', 'Verschwiegenheit', 'Confidentiality', 'Vertraulichkeit', 'Vertraulicher Umgang', 'Handling confidential information'], 'Diskretion'),
    e('reliability', 'Reliability', SOFT, ['Reliability', 'Zuverlässigkeit', 'Reliable', 'Zuverlässig', 'Verlässlichkeit', 'Pünktlichkeit', 'Punctuality', 'Dependable'], 'Zuverlässigkeit'),
    e('resilience', 'Resilience under pressure', SOFT, ['Resilience', 'Belastbarkeit', 'Belastbar', 'Stressresistenz', 'Stress resistance', 'Stress tolerance', 'Stressbeständigkeit', 'Working under pressure', 'Unter Druck arbeiten', 'Drucksituationen'], 'Belastbarkeit'),
    e('organisation', 'Organisation & time management', SOFT, ['Organizational skills', 'Organisational skills', 'Organisationstalent', 'Organisationsfähigkeit', 'Organisationsvermögen', 'Koordinationsfähigkeit', 'Organisation und Koordination', 'Gut organisiert', 'Time management', 'Zeitmanagement', 'Prioritisation', 'Priorisierung', 'Prioritize tasks', 'Prioritäten setzen', 'Strukturierte Arbeitsweise', 'Structured way of working'], 'Organisationstalent'),
    e('attention-detail', 'Attention to detail', SOFT, ['Attention to detail', 'Detail-oriented', 'Detailorientiert', 'Sorgfalt', 'Sorgfältig', 'Sorgfältige Arbeitsweise', 'Genauigkeit', 'Accuracy', 'Akkuratesse', 'Gewissenhaft', 'Gewissenhaftigkeit', 'Präzision', 'Precision'], 'Sorgfalt'),
    e('flexibility', 'Flexibility', SOFT, ['Flexibility', 'Flexibilität', 'Flexibel', 'Adaptability', 'Anpassungsfähigkeit', 'Veränderungsbereitschaft', 'Willingness to learn', 'Lernbereitschaft'], 'Flexibilität'),
    e('multitasking', 'Multitasking', SOFT, ['Multitasking', 'Multi-tasking', 'Mehrere Aufgaben gleichzeitig', 'Handling multiple tasks', 'Parallel arbeiten'], 'Multitasking'),
    e('friendly', 'Friendly, professional manner', SOFT, ['Friendliness', 'Freundlichkeit', 'Friendly', 'Freundlich', 'Hilfsbereitschaft', 'Helpful', 'Hilfsbereit', 'Professional appearance', 'Gepflegtes Auftreten', 'Gepflegtes Erscheinungsbild', 'Serviceorientiertes Auftreten', 'Sicheres Auftreten', 'Professionelles Auftreten', 'Empathie', 'Empathy', 'Empathetic', 'Einfühlungsvermögen'], 'Freundliches, professionelles Auftreten')
  ];

  root.ResumeFitDictionary = (root.ResumeFitDictionary || []).concat(pack);
})(typeof globalThis !== 'undefined' ? globalThis : this);
