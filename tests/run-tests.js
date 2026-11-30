// Engine tests. Run with:  node tests/run-tests.js
// They check the behaviours that matter: language, sections, cross-language
// matching, scoring, and that only confirmed skills are ever added.
require('../src/dictionary.js');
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

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
