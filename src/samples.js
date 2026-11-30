/*
 * samples.js: demo data. Everything here is fictional.
 * The "Load sample" buttons use these so the tool can be shown to anyone
 * without exposing a real resume.
 */
(function (root) {
  'use strict';

  var jobEN = [
    'Digital Analytics Consultant (m/f/d)',
    '',
    'About us',
    'We are a growing consultancy helping retail and finance brands make better use of their customer data. We offer a hybrid working model, 30 vacation days and a learning budget.',
    '',
    'Your responsibilities',
    '- Design measurement plans and implement tracking with Google Tag Manager and a data layer',
    '- Build dashboards and reports in Looker Studio or Tableau for client stakeholders',
    '- Analyse customer journeys and funnels in GA4 and Adobe Analytics and recommend improvements',
    '- Advise clients on GDPR-compliant consent management',
    '- Run A/B tests and present insights to non-technical audiences',
    '',
    'Requirements',
    '- 3+ years of experience in digital analytics or web analytics',
    '- Strong SQL skills',
    '- Experience with Google Analytics 4 and tag management',
    '- Stakeholder management and clear communication',
    '- Fluent English; German is a plus',
    '',
    'Nice to have',
    '- Python for data analysis',
    '- Experience with a Customer Data Platform (CDP) or Tealium',
    '- Agile working methods (Scrum)'
  ].join('\n');

  var jobDE = [
    'Digital Analytics Consultant (m/w/d)',
    '',
    'Über uns',
    'Wir sind eine wachsende Beratung für Marketing-Technologie. Wir bieten Home-Office, 30 Urlaubstage und ein Weiterbildungsbudget.',
    '',
    'Deine Aufgaben',
    '- Entwicklung von Messkonzepten und Implementierung des Trackings mit dem Google Tag Manager und Data Layer',
    '- Aufbau von Dashboards und Reportings in Looker Studio oder Power BI für Kunden und Stakeholder',
    '- Analyse der Customer Journey und von Funnels in GA4 und Adobe Analytics',
    '- Beratung zu DSGVO-konformem Consent Management',
    '- Durchführung von A/B-Tests und verständliche Präsentation der Ergebnisse',
    '',
    'Das bringst du mit',
    '- Mindestens 3 Jahre Erfahrung in der Webanalyse oder Digital Analytics',
    '- Sehr gute SQL-Kenntnisse',
    '- Erfahrung mit Google Analytics 4 und Tag-Management',
    '- Kommunikationsstärke und Erfahrung im Stakeholder-Management',
    '- Verhandlungssichere Deutsch- und gute Englischkenntnisse',
    '',
    'Von Vorteil',
    '- Python-Kenntnisse für Datenanalysen',
    '- Erfahrung mit einer Customer Data Platform (CDP) oder Tealium',
    '- Agile Arbeitsweise (Scrum)'
  ].join('\n');

  var resume = [
    'Alex Example',
    'Digital Analytics Consultant | alex@example.com | Example City',
    '',
    'SUMMARY',
    'Digital analytics professional with experience in web tracking, reporting and customer data. Comfortable working with marketing and engineering teams.',
    '',
    'SKILLS',
    'Google Analytics, Google Tag Manager, SQL, Tableau, Excel, A/B testing, GDPR',
    '',
    'EXPERIENCE',
    'Digital Analyst, Example Retail GmbH (2021 - 2024)',
    '- Implemented tracking for the online shop using a data layer and Google Tag Manager',
    '- Built Tableau dashboards for the marketing team and reported weekly KPIs',
    '- Ran A/B tests on the checkout and analysed conversion funnels',
    '- Documented a measurement plan aligned with GDPR requirements',
    '',
    'EDUCATION',
    'M.Sc. Information Systems, Example University',
    '',
    'LANGUAGES',
    'English (fluent), German (B1)'
  ].join('\n');

  root.ResumeFitSamples = { jobEN: jobEN, jobDE: jobDE, resume: resume };
})(typeof globalThis !== 'undefined' ? globalThis : this);
