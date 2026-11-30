// Engine tests. Run with:  node tests/run-tests.js
// They check the behaviours that matter: language, sections, cross-language
// matching, scoring, and that only confirmed skills are ever added.
require('../src/dictionary.js');
require('../src/dictionary-it.js');
require('../src/dictionary-office.js');
require('../src/dictionary-finance.js');
require('../src/dictionary-building.js');
require('../src/engine.js');
require('../src/samples.js');

var R = globalThis.ResumeFit, S = globalThis.ResumeFitSamples;
var passed = 0, failed = 0;
function check(name, cond, detail) {
  if (cond) { passed++; console.log('  PASS  ' + name); }
  else { failed++; console.log('  FAIL  ' + name + (detail ? '  -> ' + detail : '')); }
}
function term(res, id) { return res.terms.filter(function (t) { return t.id === id; })[0]; }
function ids(res, pick) { return res.terms.filter(pick).map(function (t) { return t.id; }).sort().join(', '); }

console.log('\nEnglish job post vs sample resume');
var jobEN = R.analyzeJob(S.jobEN);
var en = R.evaluate(jobEN, S.resume);
check('detects English', jobEN.lang === 'en');
check('GA4 is key and matched ("Google Analytics" on resume)', term(en, 'ga4') && term(en, 'ga4').weight === 'key' && term(en, 'ga4').matched);
check('Adobe Analytics is key and missing', term(en, 'adobe-analytics') && term(en, 'adobe-analytics').weight === 'key' && !term(en, 'adobe-analytics').matched);
check('Consent management is missing', term(en, 'consent') && !term(en, 'consent').matched);
check('"Google Analytics 4" counts once, not also as generic "Analytics"', !term(en, 'data-analysis') || term(en, 'data-analysis').count < 3, JSON.stringify(term(en, 'data-analysis')));
check('Python is bonus (Nice to have section)', term(en, 'python') && term(en, 'python').weight === 'bonus');
check('CDP is bonus', term(en, 'cdp') && term(en, 'cdp').weight === 'bonus');
check('Scrum/Agile is bonus', term(en, 'agile') && term(en, 'agile').weight === 'bonus');
check('"German is a plus" makes German bonus', term(en, 'german') && term(en, 'german').weight === 'bonus', JSON.stringify(term(en, 'german')));
check('"Fluent English" stays key (same line, other clause)', term(en, 'english') && term(en, 'english').weight === 'key');
check('"Customer Data Platform (CDP)" on one line counts as one mention', term(en, 'cdp') && term(en, 'cdp').count === 1, JSON.stringify(term(en, 'cdp')));
check('skills named only in "About us" are ignored', !R.analyzeJob('About us\nWe use Tableau and Python every day.\n\nRequirements\n- SQL').terms.some(function (t) { return t.id === 'tableau' || t.id === 'python'; }));
check('Benefits text ("learning budget") not turned into skills', !term(en, 'training'));
console.log('     missing key: ' + ids(en, function (t) { return t.weight === 'key' && !t.matched; }));
console.log('     score: ' + en.score.percent + '%  key ' + en.score.keyMatched + '/' + en.score.keyTotal + '  bonus ' + en.score.bonusMatched + '/' + en.score.bonusTotal);

console.log('\nGerman job post vs the same (English) resume');
var jobDE = R.analyzeJob(S.jobDE);
var de = R.evaluate(jobDE, S.resume);
check('detects German', jobDE.lang === 'de');
check('DSGVO in the post matches "GDPR" on the English resume (cross-language)', term(de, 'gdpr') && term(de, 'gdpr').matched, JSON.stringify(term(de, 'gdpr')));
check('Messkonzept matches "measurement plan"', term(de, 'measurement-plan') && term(de, 'measurement-plan').matched);
check('Webanalyse matches "digital analytics"', term(de, 'web-analytics') && term(de, 'web-analytics').matched);
check('"Von Vorteil" makes Python bonus', term(de, 'python') && term(de, 'python').weight === 'bonus');
check('"Über uns" / "Wir bieten" ignored', !term(de, 'martech'), JSON.stringify(term(de, 'martech')));
check('German label is shown for a German post', term(de, 'consent') && term(de, 'consent').display === 'Consent Management');
check('Deutsch (verhandlungssicher) is key', term(de, 'german') && term(de, 'german').weight === 'key');
check('Insertion uses the post\'s own wording (DSGVO)', term(de, 'gdpr') && /DSGVO/.test(term(de, 'gdpr').insertion), term(de, 'gdpr') && term(de, 'gdpr').insertion);
console.log('     missing key: ' + ids(de, function (t) { return t.weight === 'key' && !t.matched; }));
console.log('     score: ' + de.score.percent + '%');

console.log('\nApplying confirmed skills');
var secs = R.findSections(S.resume);
check('finds the SKILLS and SUMMARY sections', secs.skills && secs.summary);
var changes = [
  { text: term(en, 'adobe-analytics').insertion, placement: 'skills' },
  { text: term(en, 'consent').insertion, placement: 'skills' }
];
var applied = R.applyChanges(S.resume, changes, { lang: 'en' });
var skillsLine = applied.text.split('\n')[7];
check('skills are appended to the existing skills line', /GDPR, Adobe Analytics, Consent management/i.test(skillsLine) || /Adobe Analytics/.test(skillsLine) && /Consent/i.test(skillsLine), skillsLine);
check('nothing else in the resume changed', applied.text.split('\n').length === S.resume.split('\n').length && applied.text.replace(skillsLine, '') === S.resume.replace(S.resume.split('\n')[7], ''));
var added = applied.lines.map(function (l) { return l.filter(function (s) { return s.add; }).map(function (s) { return s.t; }).join(''); }).join('');
check('additions are marked for highlighting and contain only confirmed terms', /Adobe Analytics/.test(added) && /Consent/i.test(added) && !/Python|Tealium|Scrum/i.test(added), added);
var after = R.evaluate(jobEN, applied.text);
check('score rises after confirmed additions', after.score.percent > en.score.percent, en.score.percent + ' -> ' + after.score.percent);
check('the two added skills now match', term(after, 'adobe-analytics').matched && term(after, 'consent').matched);
var none = R.applyChanges(S.resume, [], { lang: 'en' });
check('no changes means the resume is returned unchanged', none.text === S.resume);

var sumApplied = R.applyChanges(S.resume, [{ text: 'Python', placement: 'summary', sentence: 'Hands-on experience with Python.' }], { lang: 'en' });
check('summary sentence is added after the summary paragraph', /customer data\. Comfortable working with marketing and engineering teams\. Hands-on experience with Python\./.test(sumApplied.text), sumApplied.text.split('\n')[4]);

var noSkills = 'Alex Example\n\nEXPERIENCE\nAnalyst at Example Co.\n- Built reports';
var ns = R.applyChanges(noSkills, [{ text: 'SQL', placement: 'skills' }], { lang: 'en' });
check('resume without a skills section gets a small new one at the end', /Key skills\nSQL$/.test(ns.text), JSON.stringify(ns.text));
var nsDe = R.applyChanges(noSkills, [{ text: 'SQL', placement: 'skills' }], { lang: 'de' });
check('German resume gets a "Kenntnisse" heading', /Kenntnisse\nSQL$/.test(nsDe.text));

var bullets = 'Name\n\nSKILLS\n• Analytics: GA4, GTM\n• Data: SQL\n\nEXPERIENCE\nAnalyst';
var bu = R.applyChanges(bullets, [{ text: 'Tableau', placement: 'skills' }], { lang: 'en' });
check('bullet-style skills list gets a new bullet line', /• Data: SQL\n• Tableau\n\nEXPERIENCE/.test(bu.text), JSON.stringify(bu.text));

console.log('\nEdge cases');
check('empty job post gives an empty, safe result', R.evaluate(R.analyzeJob(''), S.resume).terms.length === 0);
check('empty resume matches nothing', R.evaluate(jobEN, '').score.percent === 0);
var plain = R.evaluate(R.analyzeJob('We need SQL, Python and Tableau.'), 'I know SQL.');
check('post without headings counts mentions as key', plain.terms.every(function (t) { return t.weight === 'key'; }) && plain.score.percent === 33, plain.score.percent);
check('punctuated skill "A/B-Tests" is found', R.analyzeJob('Erfahrung mit A/B-Tests').terms.some(function (t) { return t.id === 'ab-testing'; }));
check('German plural/compound "Datenanalysen" is found', R.analyzeJob('Erstellung von Datenanalysen').terms.some(function (t) { return t.id === 'data-analysis'; }));
check('"Git" does not match inside "GitHub"', !R.analyzeJob('We use GitHub daily').terms.some(function (t) { return t.id === 'git' && t.insertion === 'Git'; }));


// ---------------------------------------------------------------------------
console.log('\nLibrary integrity');
var D = globalThis.ResumeFitDictionary;
var idList = D.map(function (x) { return x.id; });
check('library has more than 200 skills', D.length > 200, D.length);
check('no duplicate skill ids', idList.every(function (id, i) { return idList.indexOf(id) === i; }));
var seen = {}, shared = [];
D.forEach(function (ent) {
  ent.aliases.forEach(function (a) {
    var cs = a.charAt(0) === '=';
    var raw = a.replace(/^[~=]/, '');
    var key = (cs ? 'CS:' + raw.replace(/[\s\-]+/g, '') : raw.toLowerCase().replace(/[\s\-]+/g, ''));
    (seen[key] = seen[key] || []).push(ent.id);
  });
});
Object.keys(seen).forEach(function (k) { if (seen[k].filter(function (v, i, arr) { return arr.indexOf(v) === i; }).length > 1) shared.push(k + ' -> ' + seen[k].join('/')); });
check('no alias is shared by two skills (that would count one word twice)', shared.length === 0, shared.join('; '));
check('every skill has a label, an area and at least one alias', D.every(function (x) { return x.label && x.cat && x.aliases.length > 0; }));
var areas = {}; D.forEach(function (x) { areas[x.cat] = true; });
check('library spans at least 15 areas', Object.keys(areas).length >= 15, Object.keys(areas).length);

console.log('\nCase-sensitive aliases ("=")');
function ids2(text, opts) { return R.analyzeJob(text, opts).terms.map(function (x) { return x.id; }); }
check('"React" the library is found', ids2('Requirements\n- Experience with React and TypeScript').indexOf('js-frameworks') !== -1);
check('"react" the verb is not a skill', ids2('Requirements\n- You react quickly to customer requests').indexOf('js-frameworks') === -1);
check('"Excel" the tool is found, "excel" the verb is not', ids2('Requirements\n- Excel skills').indexOf('excel') !== -1 && ids2('Requirements\n- You excel at teamwork').indexOf('excel') === -1);
check('"Java" does not match inside "JavaScript"', ids2('Requirements\n- JavaScript').indexOf('java') === -1);

console.log('\nExtra keywords');
var extraJob = 'Requirements\n- SQL and Python\n- Experience with ArchiMate modelling\n- Knowledge of Kubernetes';
var j1 = R.analyzeJob(extraJob, { extra: ['ArchiMate', 'kubernetes', 'ArchiMate', ' ', 'x'] });
var arch = j1.terms.filter(function (x) { return x.display === 'ArchiMate'; });
check('an unknown keyword becomes a scored custom skill', arch.length === 1 && arch[0].custom && arch[0].weight === 'key' && arch[0].cat === 'Your keywords', JSON.stringify(arch.map(function (x) { return x.id; })));
check('duplicates, blanks and one-letter keywords are ignored (2 real keywords: ArchiMate, Kubernetes)', j1.terms.filter(function (x) { return x.userAdded; }).length === 2 && !j1.terms.some(function (x) { return x.display === 'x'; }), j1.terms.filter(function (x) { return x.userAdded; }).map(function (x) { return x.display; }).join(', '));
check('a keyword the library already knows is not added twice', j1.terms.filter(function (x) { return x.id === 'kubernetes'; }).length === 1);
var e1 = R.evaluate(j1, 'I model with ArchiMate daily. SQL, Python and Kubernetes.');
check('the custom keyword is matched against the resume', e1.terms.filter(function (x) { return x.display === 'ArchiMate'; })[0].matched === true);
var e2 = R.evaluate(j1, 'I model daily. SQL, Python and Kubernetes.');
check('a missing custom keyword lowers the score', e2.terms.filter(function (x) { return x.display === 'ArchiMate'; })[0].matched === false && e2.score.percent < e1.score.percent);
var j2 = R.analyzeJob('Requirements\n- SQL', { extra: ['Terraform'] });
var tf = j2.terms.filter(function (x) { return x.id === 'iac'; })[0];
check('a library skill added by hand is marked "added by you" and scored as key', tf && tf.userAdded && tf.weight === 'key' && tf.count === 0, JSON.stringify(tf));
var ap = R.applyChanges('Name\n\nSKILLS\nSQL', [{ text: 'ArchiMate', placement: 'skills' }], { lang: 'en' });
check('a confirmed custom keyword can be added to the resume', /SQL, ArchiMate/.test(ap.text), ap.text);
check('a custom keyword is not repeated in the "not checked" list', R.analyzeJob('Requirements\n- ArchiMate and ArchiMate', { extra: ['ArchiMate'] }).others.every(function (o) { return o.key !== 'archimate'; }));

console.log('\nNot-checked terms (never scored)');
var ucPost = 'Your responsibilities\n- Design measurement plans and build dashboards\n- Analyse customer journeys\nRequirements\n- Experience with TOGAF and COBIT\n- F# and Node.js\n- Docker, Snowpipe and Terraform\n- Snowpipe\nAbout us\nWe love Zebracorn and QUICKSAND.';
var ucJob = R.analyzeJob(ucPost);
var uc = ucJob.others.map(function (o) { return o.display; });
check('acronyms are listed (TOGAF)', uc.indexOf('TOGAF') !== -1, uc.join(', '));
check('symbol terms are listed (F#)', uc.indexOf('F#') !== -1, uc.join(', '));
check('skills the library knows (C++, VLAN, Docker) are scored, not listed as unknown', R.analyzeJob('Requirements\n- C++ and VLAN\n- Docker').others.length === 0);
check('tool names in a list are listed (Snowpipe)', uc.indexOf('Snowpipe') !== -1, uc.join(', '));
check('sentence-starting verbs are not listed (Design, Analyse)', uc.indexOf('Design') === -1 && uc.indexOf('Analyse') === -1, uc.join(', '));
check('terms from "About us" are ignored', uc.indexOf('Zebracorn') === -1 && uc.indexOf('QUICKSAND') === -1, uc.join(', '));
check('the job title line is not listed', R.analyzeJob('Solution Architect (m/f/d)\n\nRequirements\n- SQL').others.every(function (o) { return o.display !== 'Architect' && o.display !== 'Solution Architect'; }));
check('"Spring Boot"-style names stay one phrase', R.analyzeJob('Requirements\n- Built with Zephyr Engine and Quantum Flow').others.some(function (o) { return o.display === 'Zephyr Engine'; }));
var ucEval = R.evaluate(ucJob, 'I work with TOGAF and F#.');
check('"not checked" terms report whether the resume mentions them', ucEval.others.filter(function (o) { return o.display === 'TOGAF'; })[0].matched === true && ucEval.others.filter(function (o) { return o.display === 'Snowpipe'; })[0].matched === false);
var scoreA = R.evaluate(ucJob, 'nothing relevant').score.percent, scoreB = R.evaluate(ucJob, 'TOGAF COBIT F# Snowpipe').score.percent;
check('"not checked" terms never change the score', scoreA === scoreB, scoreA + ' vs ' + scoreB);
check('German posts do not flag ordinary German nouns', R.analyzeJob('Anforderungen\n- Erfahrung im Kundenkontakt\n- Sorgfältige Arbeitsweise und Teamfähigkeit').others.length === 0, R.analyzeJob('Anforderungen\n- Erfahrung im Kundenkontakt\n- Sorgfältige Arbeitsweise und Teamfähigkeit').others.map(function (o) { return o.display; }).join(', '));
check('"hast" and other common German words are never listed', R.analyzeJob('Das bringst du mit\n- Du hast Erfahrung\n- Du hast Lust\n- Du hast Spaß').others.every(function (o) { return o.key !== 'hast'; }));

console.log('\nCoverage by profession (does the library recognise what typical posts ask for?)');
var ROLES = [
  { name: 'Software engineer (EN)', expect: ['java', 'spring', 'docker', 'kubernetes', 'cicd', 'sql', 'apis', 'microservices', 'aws', 'iac', 'unit-testing', 'code-review', 'git', 'messaging', 'caching'],
    post: 'Requirements\n- Strong Java and Spring Boot experience\n- Docker, Kubernetes and CI/CD pipelines (Jenkins)\n- PostgreSQL, REST APIs and microservices\n- AWS and Terraform\n- Unit testing, code reviews and Git\n\nNice to have\n- Kafka, Redis' },
  { name: 'IT systems technician (DE)', expect: ['windows-server', 'linux', 'networking', 'firewall-vpn', 'm365', 'virtualization', 'it-support', 'itsm', 'cisco'],
    post: 'Anforderungen\n- Kenntnisse in Windows Server, Active Directory und Linux\n- Netzwerktechnik: TCP/IP, VLAN, Firewall, VPN\n- Microsoft 365 und Virtualisierung (VMware)\n- First-Level-Support und Second-Level-Support, Ticketsystem\n\nVon Vorteil\n- ITIL, CCNA' },
  { name: 'Cloud architect (EN)', expect: ['cloud-arch', 'aws', 'azure-gcp', 'kubernetes', 'iac', 'iam', 'microservices', 'apis', 'stakeholder', 'leadership', 'messaging'],
    post: 'Requirements\n- Cloud architecture on AWS or Azure\n- Kubernetes, Terraform, infrastructure as code\n- IAM and security\n- Microservices, event-driven design, API design\n- Stakeholder management and technical leadership\n\nNice to have\n- Kafka' },
  { name: 'IT project manager (DE)', expect: ['project-mgmt', 'pm-certs', 'agile', 'jira', 'budget', 'risk', 'stakeholder', 'communication', 'leadership'],
    post: 'Dein Profil\n- Projektmanagement-Erfahrung (PMP oder PRINCE2 von Vorteil)\n- Agile Methoden (Scrum), Jira\n- Budgetverantwortung und Risikomanagement\n- Stakeholder-Management und Kommunikationsstärke\n- Teamführung und Coaching' },
  { name: 'Office assistant (DE)', expect: ['office-mgmt', 'calendar', 'correspondence', 'document-mgmt', 'supplies', 'travel-expenses', 'ms-office', 'excel', 'reliability', 'discretion', 'organisation', 'german', 'english'],
    post: 'Deine Aufgaben\n- Allgemeine Büroorganisation und Sekretariatsaufgaben\n- Terminkoordination und Kalenderverwaltung\n- Korrespondenz und Protokolle\n- Ablage und Dokumentenverwaltung\n- Bestellwesen und Büromaterial\n- Reisekostenabrechnung\n\nDas bringst du mit\n- Sehr gute MS-Office-Kenntnisse (Word, Excel, Outlook)\n- Zuverlässigkeit, Diskretion und Organisationstalent\n- Gute Deutsch- und Englischkenntnisse' },
  { name: 'Receptionist (EN)', expect: ['reception', 'phone', 'calendar', 'complaints', 'customer-service', 'friendly', 'discretion', 'multitasking', 'ms-office', 'access-control', 'english', 'german'],
    post: 'Responsibilities\n- Reception and visitor management at the front desk\n- Telephone switchboard and call handling\n- Calendar management and appointment scheduling\n- Complaint handling with a friendly, professional manner\n- Issue visitor badges\n\nRequirements\n- Customer service experience\n- Discretion and multitasking\n- Microsoft Office\n- Fluent English and German' },
  { name: 'Bank teller (DE)', expect: ['teller', 'payments', 'accounts', 'lending', 'aml-kyc', 'sales', 'customer-service', 'discretion', 'ms-office'],
    post: 'Ihre Aufgaben\n- Schalterdienst und Kassenführung\n- Abwicklung des Zahlungsverkehrs (Überweisungen, Lastschriften, Daueraufträge)\n- Beratung zu Girokonto, Sparprodukten und Krediten\n- Einhaltung der Geldwäscheprävention (KYC)\n- Cross-Selling von Bankprodukten\n\nIhr Profil\n- Kundenorientierung und Verschwiegenheit\n- Sicherer Umgang mit MS Office' },
  { name: 'Accountant (EN)', expect: ['ap-ar', 'accounting', 'payroll-tax', 'accounting-software', 'sap', 'controlling', 'excel', 'attention-detail'],
    post: 'Responsibilities\n- Accounts payable and accounts receivable\n- Month-end closing and account reconciliation\n- Prepare VAT returns and payroll\n- Use DATEV or SAP\n- Support controlling and financial reporting\n\nRequirements\n- HGB or IFRS knowledge\n- Excel, attention to detail' },
  { name: 'Architect (DE)', expect: ['design-phases', 'permits', 'fire-safety', 'accessible-design', 'bim', 'tendering', 'cad-drafting', 'building-norms'],
    post: 'Ihre Aufgaben\n- Entwurfsplanung und Ausführungsplanung (Leistungsphasen 1-5 nach HOAI)\n- Erstellung von Bauanträgen und Genehmigungsplanung\n- Brandschutz und Barrierefreies Bauen\n- BIM-Koordination mit Revit\n- Ausschreibung und Vergabe nach VOB\n\nIhr Profil\n- Sicherer Umgang mit ArchiCAD oder Allplan\n- Kenntnisse im Baurecht und DIN-Normen' },
  { name: 'Civil engineer (DE)', expect: ['structural', 'fem', 'construction-materials', 'site-supervision', 'tendering', 'cost-estimation', 'construction-safety', 'civil-general', 'roads-bridges', 'water-engineering', 'surveying', 'gis-civil'],
    post: 'Aufgaben\n- Tragwerksplanung und statische Berechnungen nach Eurocode\n- Bemessung von Stahlbeton- und Stahlbauten mit RFEM\n- Bauleitung und Bauüberwachung\n- Ausschreibung, Mengenermittlung und Kostenschätzung nach VOB\n- Arbeitssicherheit und SiGeKo\n\nProfil\n- Studium Bauingenieurwesen\n- Erfahrung mit Straßenbau oder Wasserbau\n- Vermessung (Tachymeter), AutoCAD Civil 3D' },
  { name: 'Data analyst (EN, original field)', expect: ['sql', 'python', 'tableau', 'powerbi', 'dashboards', 'ab-testing', 'statistics', 'stakeholder', 'communication', 'gdpr', 'lakehouse-tools', 'dbt-airflow'],
    post: 'Requirements\n- SQL and Python\n- Tableau or Power BI dashboards\n- A/B testing and statistics\n- Stakeholder communication, GDPR\n\nNice to have\n- Snowflake, dbt, Airflow' }
];
ROLES.forEach(function (role) {
  var found = ids2(role.post);
  var hit = role.expect.filter(function (id) { return found.indexOf(id) !== -1; });
  var miss = role.expect.filter(function (id) { return found.indexOf(id) === -1; });
  var recall = hit.length / role.expect.length;
  check(role.name + ': recognises at least 85% of the expected skills (' + hit.length + '/' + role.expect.length + ')', recall >= 0.85, 'missing: ' + miss.join(', '));
});
console.log('\nShortened German compounds');
check('"Team- und Kommunikationsfähigkeit" is read as Teamfähigkeit and Kommunikationsfähigkeit', (function () { var f = ids2('Profil\n- Team- und Kommunikationsfähigkeit'); return f.indexOf('teamwork') !== -1 && f.indexOf('communication') !== -1; })(), ids2('Profil\n- Team- und Kommunikationsfähigkeit').join(', '));
check('"Entwurfs-, Genehmigungs- und Ausführungsplanung" is spelled out', (function () { var f = R.analyzeJob('Aufgaben\n- Entwurfs-, Genehmigungs- und Ausführungsplanung'); return f.terms.some(function (x) { return x.id === 'design-phases'; }); })());
check('a resume that writes the short form still matches', R.evaluate(R.analyzeJob('Profil\n- Teamfähigkeit'), 'Team- und Kommunikationsfähigkeit').terms[0].matched === true);

console.log('\nReal job posts (public postings from the Bundesagentur für Arbeit job board, personal details removed)');
// Known gap, kept on purpose: "Telefonische und schriftliche Kommunikation" is not matched as telephone handling.
var REAL = [
  { name: 'Bank adviser (real, DE)', expect: ['sales', 'investments', 'lending', 'vocational', 'customer-service'],
    post: 'Bankkaufmann (m/w/d) Privatkundenberatung\n\nIhre Aufgaben im Privatkundenvertrieb:\n\nIndividuelle Beratung – Sie beraten Ihre zugeordneten Kunden (m/w/d) individuell und bedarfsorientiert – digital oder vor Ort.\nPassende Lösungen – Sie finden für Geldanlage, Kreditgeschäft, Vorsorge oder Absicherung die passende Lösung für unsere Kunden (m/w/d).\nBedarfsanalyse – Sie erkennen zusätzlichen Beratungsbedarf und erörtern diesen aktiv mit Ihren Kunden.\n\nIhr Profil:\n\nAbgeschlossene Ausbildung zum Bankkaufmann (m/w/d) mit anschließender Weiterqualifizierung zum Fachwirt (m/w/d).\nSpaß am Vertrieb von Finanzdienstleistungen und am Kundenkontakt sowie eine ziel‑ und ergebnisorientierte Arbeitsweise.\nSicheres, kompetentes Auftreten und Freude an Kommunikation.\n\nWir bieten:\n\nattraktive Vergütung - nach dem TVöD-S\nUrlaub - 32 Tage Urlaub\nFlexibles Arbeiten – durch Gleitzeitmodell' },
  { name: 'Civil engineer (real, DE)', expect: ['design-phases', 'structural', 'tendering', 'site-supervision', 'fem', 'cad-drafting', 'roads-bridges', 'teamwork'],
    post: 'Bauingenieur/Bauleiter im konstruktiven Ingenieurbau (m/w/d)\n\nNeben der Entwurfs-, Genehmigungs- und Ausführungsplanung, der Ausschreibung, sowie der Tragwerksplanung, gehört das Begutachten und das Prüfen von Ingenieurbauwerken zu unseren Leistungen.\nEinen Bauingenieur/Bauleiter/Tragwerksplaner (m/w/d) in Vollzeit im Bereich Brückenbau.\n\nIhre Aufgaben:\nAls Bauingenieur:in erwarten Sie bei uns vielfältige Aufgaben in den Leistungsphasen 1-9 der Objektplanung und 1-6 der Tragwerksplanung der HOAI.\n\nProjektabwicklung:\nOrganisation und Koordination von Projekten\n\nTragwerksplanung (selbständig oder begleitend)\nBauwerksprüfungen\nAngebotsprüfungen und Erstellen von Angeboten\n\nIhr Profil:\nVorausgesetzt wird ein abgeschlossenes Studium als Bauingenieur:in.\n\nPersönliche Stärken:\nTeam- und Kommunikationsfähigkeit\n\nErfahrungen und Kenntnisse:\nIdealerweise sind Sie vertraut mit der Statiksoftware Sofistik und dem Zeichnungsprogramm Allplan oder haben die Bereitschaft die Programme zu erlernen' },
  { name: 'Receptionist (real, DE)', expect: ['reception', 'calendar', 'office-mgmt', 'reliability', 'organisation', 'friendly', 'german', 'foreign-languages'],
    post: 'Rezeptionskraft / Bürokraft (m/w/d)\n\nIhre Aufgaben:\n* Empfang und Betreuung unserer Patientinnen und Patienten\n* Terminvergabe und Koordination der Behandlungstermine\n* Telefonische und schriftliche Kommunikation\n* Allgemeine administrative Tätigkeiten an der Rezeption\nIhr Profil:\n* Sehr gute Deutschkenntnisse in Wort und Schrift\n* Russischkenntnisse\n* Freundliches, höfliches und serviceorientiertes Auftreten\n* Zuverlässigkeit, Organisationstalent und Freude am Umgang mit Menschen\nWir bieten Ihnen:\n* Eine angenehme Arbeitsatmosphäre\n* Flexible Arbeitszeiten am Nachmittag' }
];
REAL.forEach(function (r) {
  var job = R.analyzeJob(r.post), found = job.terms.map(function (x) { return x.id; });
  var miss = r.expect.filter(function (id) { return found.indexOf(id) === -1; });
  check(r.name + ': recognises ' + (r.expect.length - miss.length) + ' of ' + r.expect.length + ' expected skills', miss.length === 0, 'missing: ' + miss.join(', '));
  check(r.name + ': the "not checked" list has no filler words', job.others.every(function (o) { return ['innen', 'passende', 'konstruktiven', 'erwartet', 'umgang', 'kolleg'].indexOf(o.key) === -1; }), job.others.map(function (o) { return o.display; }).join(', '));
});

check('an office post does not pick up civil-engineering or banking skills', (function () {
  var cats = R.analyzeJob(ROLES[4].post).terms.map(function (x) { return x.cat; });
  return cats.indexOf('Civil engineering & construction') === -1 && cats.indexOf('Banking & finance') === -1 && cats.indexOf('Architecture & design') === -1;
})());
check('an IT post does not pick up office, banking or construction skills', (function () {
  var cats = R.analyzeJob(ROLES[0].post).terms.map(function (x) { return x.cat; });
  return ['Office & administration', 'Reception & customer service', 'Banking & finance', 'Civil engineering & construction', 'Architecture & design'].every(function (c) { return cats.indexOf(c) === -1; });
})());
check('the original English sample post still reads the same way', R.analyzeJob(S.jobEN).terms.length === 27 && R.evaluate(R.analyzeJob(S.jobEN), S.resume).score.percent === 63, R.analyzeJob(S.jobEN).terms.length + ' skills, ' + R.evaluate(R.analyzeJob(S.jobEN), S.resume).score.percent + '%');
check('the original German sample post still reads the same way', R.evaluate(R.analyzeJob(S.jobDE), S.resume).score.percent === 61, R.evaluate(R.analyzeJob(S.jobDE), S.resume).score.percent + '%');

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
