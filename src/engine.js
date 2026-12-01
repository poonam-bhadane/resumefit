/*
 * engine.js: the matching engine behind ResumeFit.
 *
 * No AI and no network. Pure functions on plain text, so it runs the same in
 * the browser and in Node (see tests/run-tests.js).
 *
 *   analyzeJob(jobText, {extra:[..]})   -> what the job post asks for (+ your own keywords)
 *   evaluate(job, resumeText)           -> which of those are on the resume + a score
 *   applyChanges(resumeText, changes)   -> the resume with ONLY the confirmed additions
 *   findSections(resumeText)            -> where a skills list / summary exists
 *
 * How the job post is read:
 *   1. Skills come from a bilingual dictionary (dictionary.js). Overlaps are
 *      resolved longest-first, so "Google Analytics 4" is one skill, not three.
 *   2. Headings split the post into sections. Requirements and tasks count as
 *      KEY. "Nice to have" / "von Vorteil" counts as BONUS. "About us" and
 *      "Benefits" are ignored. A clause such as "German is a plus" is BONUS
 *      even inside a requirements list.
 *   3. Terms the library does not know (acronyms, tool names, repeated phrases)
 *      are listed as "not checked". They are never part of the score.
 *   4. Keywords the user adds are scored as key requirements.
 */
(function (root) {
  'use strict';

  var DICT = root.ResumeFitDictionary || [];

  // ---------------------------------------------------------------- helpers
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }

  // Build a regex for one alias (see dictionary.js for the alias rules).
  //   "~word"  also matches inside longer words (German compounds)
  //   "=Word"  matches this exact upper/lower case only (e.g. "=React")
  function cleanAlias(alias) {
    var c = alias.charAt(0);
    return (c === '~' || c === '=') ? alias.slice(1) : alias;
  }
  function buildRx(alias) {
    var caseSensitive = alias.charAt(0) === '=';
    if (caseSensitive) alias = alias.slice(1);
    var sub = alias.charAt(0) === '~';
    var a = sub ? alias.slice(1) : alias;
    var body = a.split(/[\s\-]+/).filter(Boolean).map(esc).join('[\\s\\-]*').replace(/'/g, "['\u2019]");
    var suffix = (!sub && a.length >= 5 && /[\p{L}]$/u.test(a)) ? '(?:s|es|n|en|er|e|ing)?' : '';
    var pre = sub ? '' : '(?<![\\p{L}\\p{N}])';
    var post = sub ? '' : '(?![\\p{L}\\p{N}])';
    return new RegExp(pre + body + suffix + post, caseSensitive ? 'gu' : 'giu');
  }

  DICT.forEach(function (entry) {
    entry._rx = entry.aliases.map(function (al) {
      return { alias: cleanAlias(al), rx: buildRx(al) };
    });
  });

  var TOKEN_RX = /[\p{L}\p{N}][\p{L}\p{N}'\u2019]*(?:-[\p{L}\p{N}]+)*/gu;

  function words(list) { return new Set(list.split(/\s+/)); }

  var STOP_EN = words('a an the and or but if then else of to in on at by for with from as is are was were be been being this that these those it its you your we our they their he she his her not no yes can could should would may might will shall do does did have has had than so such into over under about across per via also more most other some any all each both few many much own same very just only etc what who how when where which while within without including');
  var STOP_DE = words('der die das den dem des ein eine einen einem einer eines und oder aber wenn dann als wie zu zum zur im in am an auf aus bei mit nach von vor für über unter durch gegen ohne um ist sind war waren sein wird werden wurde haben hat hatte kann können soll sollen muss müssen nicht kein keine keinen auch noch nur schon sehr sowie bzw dass daß dies diese dieser dieses wir sie ihr ihre ihren ihrem ihrer du dich dir dein deine deinen deinem deiner uns unser unsere unseren unserem euch euer eure man es er sich was wer wo wann welche welcher innerhalb innen kolleg kolleginnen erwartet hast bist kannst willst musst wirst möchtest außerdem immer etwas dabei damit dafür dazu jetzt hier alle alles allen viele vielen mehr bereits eigenen eigene eigener neue neuen neuer ihren ihrem dein deinem deinen deiner deines');
  var FILLER = words('work working works team teams role roles job jobs position company companies experience experienced years year ability able strong skills skill knowledge understanding looking opportunity benefits salary apply application please candidate candidates responsibilities responsibility requirements requirement qualifications qualification preferred required plus excellent good great ideal related relevant minimum least gmbh genders new help join part clients client business projects project environment tasks task daily support offer erfahrung erfahrungen kenntnisse kenntnis unternehmen aufgaben aufgabe bewerbung bewerben mitarbeiter stelle jahre jahren jahr gute guter gutes guten sehr sowie unser unsere bieten suchen sofort vollzeit teilzeit standort arbeiten arbeit bringst mitbringen profil freude bereich bereiche möglichkeit möglichkeiten verantwortung tätigkeit tätigkeiten themen thema kunden kunde projekte projekt umfeld team-mitglied zukünftig mindestens idealerweise wünschenswert vorteil design solution solutions systems system process processes tools tool quality service services');

  var EN_MARK = words('the and of to with you we our your will for are is in an this that as');
  var DE_MARK = words('und der die das mit für wir sie du dein deine ihre ist von zu im bei auch eine einen oder sowie unser unsere ein nicht wird');

  // German writes lists of compounds with a shared ending: "Team- und Kommunikationsfähigkeit"
  // means "Teamfähigkeit und Kommunikationsfähigkeit". Spell them out before matching.
  var TAILS = 'fähigkeit|fähigkeiten|kenntnisse|erfahrung|planung|management|leitung|sicherheit|verwaltung|betreuung|beratung|organisation|koordination|kompetenz|kompetenzen|analyse|entwicklung|steuerung|prüfung|prüfungen|bearbeitung|abwicklung|stärke|orientierung|bereitschaft|verständnis|wesen|technik|buchhaltung|abrechnung|kontrolle|überwachung|konzept|konzepte|bau';
  var ENUM_RX = new RegExp('((?:\\p{L}{2,}-(?:,\\s*|\\s+))+)(?:und|oder|sowie|bzw\\.?)\\s+(\\p{L}*?(?:' + TAILS + '))(?![\\p{L}])', 'giu');
  var TAIL_END = new RegExp('(' + TAILS + ')$', 'i');
  function expandEnumerations(text) {
    return (text || '').replace(ENUM_RX, function (m, heads, second) {
      var tail = (TAIL_END.exec(second) || [])[1];
      var hs = heads.match(/\p{L}{2,}(?=-)/gu);
      if (!tail || !hs) return m;
      return hs.map(function (h) { return h + tail; }).join(', ') + ' und ' + second;
    });
  }

  // ---------------------------------------------------------- language check
  function detectLanguage(text) {
    var toks = (text || '').toLowerCase().match(TOKEN_RX) || [];
    var en = 0, de = 0;
    for (var i = 0; i < toks.length; i++) {
      if (EN_MARK.has(toks[i])) en++;
      if (DE_MARK.has(toks[i])) de++;
    }
    return de > en ? 'de' : 'en';
  }

  // --------------------------------------------- job post: headings & clauses
  var P = '(?![\\p{L}])';
  var H_NICE = new RegExp('^(nice[- ]to[- ]have|preferred( qualifications)?|bonus( points)?|desirable|pluspunkte|wünschenswert|von vorteil|zusätzlich(e)? (kenntnisse|qualifikationen)|das wäre (toll|ein plus)|ideal(erweise)?)' + P, 'iu');
  var H_MUST = new RegExp('^(requirements?|qualifications?|what you(\'|\u2019)?ll bring|what you bring|you bring|who you are|about you|your profile|must[- ]have|anforderungen|anforderungsprofil|qualifikation(en)?|ihr profil|dein profil|das bringst du mit|das bringen sie mit|was du mitbringst|was sie mitbringen|voraussetzungen|du bringst mit|sie bringen mit|responsibilities|your (tasks|role|responsibilities|impact|mission)|what you(\'|\u2019)?ll do|what you will do|the role|key responsibilities|tasks|aufgaben|ihre aufgaben|deine aufgaben|dein aufgabengebiet|ihr aufgabengebiet|das erwartet (dich|sie)|dein job|ihr job|deine rolle|ihre rolle|tätigkeiten|ihre tätigkeiten|dein profil|ihr profil)' + P, 'iu');
  var H_IGNORE = new RegExp('^(we offer|what we offer|benefits|perks|why (join|us)|about (us|the company|the team)|who we are|our offer|über uns|wir bieten|das bieten wir|unser angebot|deine vorteile|ihre vorteile|bewerbung|how to apply|so bewirbst du dich|kontakt|wer wir sind|das sind wir|equal opportunity)' + P, 'iu');
  var NICE_INLINE = /(von vorteil|wünschenswert|nice[- ]to[- ]have|(is|are) (a )?plus|a plus|plus point|preferred|ideally|idealerweise|bonus|desirable|vorteilhaft|wäre schön|ist ein plus|sind ein plus)/i;

  function headingType(clean) {
    if (H_NICE.test(clean)) return 'nice';
    if (H_MUST.test(clean)) return 'must';
    if (H_IGNORE.test(clean)) return 'ignore';
    return null;
  }

  // For each line: the section it sits in ('must' | 'nice' | 'ignore').
  function classifyLines(text) {
    var out = [], state = 'must', pos = 0;
    var lines = text.split('\n');
    for (var i = 0; i < lines.length; i++) {
      var raw = lines[i], start = pos;
      pos += raw.length + 1;
      var trimmed = raw.trim();
      var bulleted = /^[-*\u2022\u25AA\u25CF\u00B7\u2013\u2014]\s+/.test(trimmed) || /^\d+[.)]\s/.test(trimmed);
      var clean = trimmed.replace(/^[#>*_\s-]+/, '').replace(/[:*_\s]+$/, '');
      var h = null;
      if (!bulleted && clean && clean.length <= 70 && clean.split(/\s+/).length <= 8 && !/[.!?]$/.test(clean)) {
        h = headingType(clean);
      }
      if (h) state = h;
      out.push({ start: start, end: start + raw.length, ctx: state, heading: !!h });
    }
    return out;
  }

  // Is the clause around position `idx` marked as a nice-to-have?
  function clauseIsNice(text, idx) {
    var a = idx, b = idx;
    while (a > 0 && !/[;.\n]/.test(text.charAt(a - 1))) a--;
    while (b < text.length && !/[;.\n]/.test(text.charAt(b))) b++;
    return NICE_INLINE.test(text.slice(a, b));
  }

  // ------------------------------------------------------ skill extraction
  function analyzeJob(jobText, opts) {
    var text = expandEnumerations((jobText || '').replace(/\r\n?/g, '\n'));
    var lang = detectLanguage(text);
    var lines = classifyLines(text);

    var lineOf = new Int32Array(text.length + 1);
    for (var li = 0; li < lines.length; li++) {
      for (var c = lines[li].start; c <= lines[li].end && c <= text.length; c++) lineOf[c] = li;
    }

    // 1. every alias match across the whole dictionary
    var hits = [];
    DICT.forEach(function (entry, ei) {
      entry._rx.forEach(function (a) {
        a.rx.lastIndex = 0;
        var m;
        while ((m = a.rx.exec(text)) !== null) {
          if (m[0].length === 0) { a.rx.lastIndex++; continue; }
          hits.push({ ei: ei, alias: a.alias, start: m.index, end: m.index + m[0].length });
        }
      });
    });

    // 2. longest match wins; overlapping shorter matches are dropped
    hits.sort(function (x, y) { return (y.end - y.start) - (x.end - x.start) || x.start - y.start; });
    var taken = new Uint8Array(text.length + 1);
    var accepted = [];
    hits.forEach(function (h) {
      for (var i = h.start; i < h.end; i++) if (taken[i]) return;
      for (var j = h.start; j < h.end; j++) taken[j] = 1;
      accepted.push(h);
    });

    // 3. group by skill, keep only mentions outside "ignore" sections
    var byEntry = {};
    accepted.forEach(function (h) {
      var line = lines[lineOf[h.start]];
      var ctx = line.ctx;
      if (ctx === 'ignore') return;
      if (ctx === 'must' && clauseIsNice(text, h.start)) ctx = 'nice';
      var slot = byEntry[h.ei] || (byEntry[h.ei] = { lines: {}, count: 0, key: false, forms: {} });
      // Count lines, not aliases: "Customer Data Platform (CDP)" is one mention.
      if (!slot.lines[lineOf[h.start]]) { slot.lines[lineOf[h.start]] = true; slot.count++; }
      if (ctx === 'must') slot.key = true;
      slot.forms[h.alias] = (slot.forms[h.alias] || 0) + 1;
    });

    var terms = Object.keys(byEntry).map(function (k) {
      var entry = DICT[k], slot = byEntry[k];
      var best = Object.keys(slot.forms).sort(function (a, b) { return slot.forms[b] - slot.forms[a]; })[0];
      return {
        ei: +k,
        id: entry.id,
        label: entry.label,
        display: (lang === 'de' && entry.de) ? entry.de : entry.label,
        cat: entry.cat,
        weight: slot.key ? 'key' : 'bonus',
        count: slot.count,
        insertion: best
      };
    });
    var maskedExtra = [];

    // 3b. saved vocabulary: words the user taught the tool earlier (from their keywords file).
    //     They only count when THIS post uses them, so a long saved list never changes a score by itself.
    ((opts && opts.vocab) || []).forEach(function (raw) {
      var kw = cleanKeyword(raw);
      if (!kw || libraryEntryFor(kw) >= 0) return;      // empty, or the library knows it already
      var rx = buildRx(kw), m, seenLine = {}, count = 0, isKey = false, any = false;
      rx.lastIndex = 0;
      while ((m = rx.exec(text)) !== null) {
        if (m[0].length === 0) { rx.lastIndex++; continue; }
        var overlap = false;
        for (var i = m.index; i < m.index + m[0].length; i++) { if (taken[i]) { overlap = true; break; } }
        if (overlap) continue;                           // already part of a library skill
        var li = lineOf[m.index], ctx = lines[li].ctx;
        if (ctx === 'ignore') continue;
        if (ctx === 'must' && clauseIsNice(text, m.index)) ctx = 'nice';
        any = true;
        maskedExtra.push([m.index, m.index + m[0].length]);
        if (ctx === 'must') isKey = true;
        if (!seenLine[li]) { seenLine[li] = true; count++; }
      }
      if (!any) return;
      var vid = 'x:' + kw.toLowerCase();
      if (terms.some(function (t) { return t.id === vid; })) return;
      terms.push({ ei: -1, entry: makeCustom(kw), id: vid, label: kw, display: kw, cat: 'Your keywords',
        weight: isKey ? 'key' : 'bonus', count: count, insertion: kw, custom: true, saved: true });
    });

    // 4. keywords the user added: always scored as key requirements
    var seenExtra = {};
    ((opts && opts.extra) || []).forEach(function (raw) {
      var kw = cleanKeyword(raw);
      if (!kw) return;
      var key = kw.toLowerCase();
      if (seenExtra[key]) return;
      seenExtra[key] = true;

      var ei = libraryEntryFor(kw);
      if (ei >= 0) {                                   // the library already knows it
        var have = terms.filter(function (t) { return t.ei === ei; })[0];
        if (have) { have.weight = 'key'; have.userAdded = true; return; }
        var ent = DICT[ei];
        terms.push({ ei: ei, id: ent.id, label: ent.label, display: (lang === 'de' && ent.de) ? ent.de : ent.label,
          cat: ent.cat, weight: 'key', count: 0, insertion: kw, userAdded: true });
        return;
      }
      var already = terms.filter(function (t) { return t.id === 'x:' + key; })[0];
      if (already) { already.weight = 'key'; already.userAdded = true; return; }   // also a saved word
      var custom = makeCustom(kw);                     // a skill only this user cares about
      var rx = custom._rx[0].rx;
      var seenLine = {}, count = 0, m;
      rx.lastIndex = 0;
      while ((m = rx.exec(text)) !== null) {
        if (m[0].length === 0) { rx.lastIndex++; continue; }
        maskedExtra.push([m.index, m.index + m[0].length]);
        if (lines[lineOf[m.index]].ctx === 'ignore') continue;
        if (!seenLine[lineOf[m.index]]) { seenLine[lineOf[m.index]] = true; count++; }
      }
      terms.push({ ei: -1, entry: custom, id: custom.id, label: kw, display: kw, cat: 'Your keywords',
        weight: 'key', count: count, insertion: kw, userAdded: true, custom: true });
    });

    terms.sort(function (a, b) {
      return (a.weight === b.weight ? 0 : a.weight === 'key' ? -1 : 1) || b.count - a.count || a.display.localeCompare(b.display);
    });

    // 5. terms nobody scored: acronyms, tool names, repeated phrases
    var masked = text.split('');
    accepted.forEach(function (h) { for (var i = h.start; i < h.end; i++) masked[i] = ' '; });
    maskedExtra.forEach(function (r) { for (var i = r[0]; i < r[1]; i++) masked[i] = ' '; });
    var others = extractUnchecked(masked.join(''), text, lines, lineOf, lang);

    return { lang: lang, terms: terms, others: others, length: text.length };
  }

  // ------------------------------------------------------ keywords the user owns
  // Trim, collapse spaces, drop control characters. Returns '' when unusable.
  function cleanKeyword(raw, max) {
    var s = String(raw == null ? '' : raw).replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim();
    return (s.length < 2 || s.length > (max || 40)) ? '' : s;
  }

  function makeCustom(kw) {
    return { id: 'x:' + kw.toLowerCase(), label: kw, de: null, cat: 'Your keywords', aliases: [kw], custom: true,
      _rx: [{ alias: kw, rx: buildRx(kw) }] };
  }

  // Does the skills library already know this word?
  function knows(kw) {
    var c = cleanKeyword(kw);
    return !!c && libraryEntryFor(c) >= 0;
  }

  // Read a keywords file the user saved earlier. Never trusts the file: it is only data.
  function parseKeywordsFile(text) {
    var data;
    try { data = JSON.parse(text); } catch (e) { return { error: 'This is not a ResumeFit keywords file (it could not be read).' }; }
    if (!data || typeof data !== 'object' || data.app !== 'ResumeFit' || (!Array.isArray(data.keywords) && !Array.isArray(data.skills))) {
      return { error: 'This file does not look like a ResumeFit keywords file.' };
    }
    var keywords = [], skills = [], seenK = {}, seenS = {};
    (Array.isArray(data.keywords) ? data.keywords : []).slice(0, 500).forEach(function (k) {
      var name = cleanKeyword(k && typeof k === 'object' ? k.name : k);
      if (!name || seenK[name.toLowerCase()]) return;
      seenK[name.toLowerCase()] = true;
      keywords.push(name);
    });
    (Array.isArray(data.skills) ? data.skills : []).slice(0, 500).forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      var id = String(s.id == null ? '' : s.id).replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, '').trim().slice(0, 80);
      if (!id || seenS[id]) return;
      seenS[id] = true;
      skills.push({ id: id, name: cleanKeyword(s.name, 60) || id });
    });
    return { keywords: keywords, skills: skills };
  }

  // The text of the file the user keeps. Contains keywords and skill names only, never resume or job text.
  function buildKeywordsFile(data) {
    var clean = parseKeywordsFile(JSON.stringify({ app: 'ResumeFit', keywords: (data && data.keywords) || [], skills: (data && data.skills) || [] }));
    return JSON.stringify({
      app: 'ResumeFit',
      version: 1,
      saved: new Date().toISOString().slice(0, 10),
      note: 'Your own keywords and the skills you confirmed. Keep this file on your computer. It contains no resume text and no job post text.',
      keywords: clean.keywords,
      skills: clean.skills
    }, null, 2);
  }

  function slugify(s) {
    return s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'term';
  }

  // The areas the library uses, for the "area" drop-down.
  function areas() {
    var seen = {};
    DICT.forEach(function (e) { if (!e.custom) seen[e.cat] = true; });
    return Object.keys(seen).sort();
  }

  // A ready-to-save library file (src/dictionary-mine.js) from the user's own keywords.
  // Words the library already knows are left out, except entries from an earlier copy of this same file.
  function buildLibraryFile(keywords, area) {
    var areaName = cleanKeyword(area, 60) || 'Your keywords';
    var used = {}, seen = {}, entries = [];
    (keywords || []).forEach(function (raw) {
      var kw = cleanKeyword(raw);
      if (!kw || seen[kw.toLowerCase()]) return;
      seen[kw.toLowerCase()] = true;
      var ei = libraryEntryFor(kw);
      if (ei >= 0 && DICT[ei].id.indexOf('mine-') !== 0) return;
      var base = 'mine-' + slugify(kw), id = base, n = 2;
      while (used[id]) { id = base + '-' + (n++); }
      used[id] = true;
      entries.push('    e(' + JSON.stringify(id) + ', ' + JSON.stringify(kw) + ', AREA, [' + JSON.stringify(kw) + '])');
    });
    return [
      '/*',
      ' * dictionary-mine.js: your own words, written by ResumeFit.',
      ' *',
      ' * ' + entries.length + (entries.length === 1 ? ' word' : ' words') + ' from your saved keywords. Each word becomes a skill in the library:',
      ' * it is recognised in every job post and checked against your resume.',
      ' *',
      ' * To use it: replace the contents of src/dictionary-mine.js with this text and upload the file.',
      ' * To change it later: load your keywords file in ResumeFit and copy a new version.',
      ' */',
      '(function (root) {',
      "  'use strict';",
      '',
      '  var AREA = ' + JSON.stringify(areaName) + ';',
      '',
      '  function e(id, label, cat, aliases, de) {',
      '    return { id: id, label: label, de: de || null, cat: cat, aliases: aliases };',
      '  }',
      '',
      '  var pack = [',
      entries.join(',\n'),
      '  ];',
      '',
      '  root.ResumeFitDictionary = (root.ResumeFitDictionary || []).concat(pack);',
      "})(typeof globalThis !== 'undefined' ? globalThis : this);",
      ''
    ].join('\n');
  }

  // Which library entry is exactly this text? (so "kubernetes" is not added twice)
  function libraryEntryFor(kw) {
    for (var ei = 0; ei < DICT.length; ei++) {
      var rxs = DICT[ei]._rx;
      for (var i = 0; i < rxs.length; i++) {
        rxs[i].rx.lastIndex = 0;
        var m = rxs[i].rx.exec(kw);
        if (m && m.index === 0 && m[0].length === kw.length) return ei;
      }
    }
    return -1;
  }

  var ABBR_SKIP = words('MWD GMBH AG KG UG SE EU USA UK DE EN CEO CFO COO CTO CV FAQ PDF OK DACH ABC XYZ AND OR THE FOR NEW WIR ODER UND');
  var MONTHS = words('january february march april may june july august september october november december montag dienstag mittwoch donnerstag freitag samstag sonntag januar februar märz mai juni juli oktober dezember monday tuesday wednesday thursday friday saturday sunday');

  // Terms the library does not know. They are listed, never scored.
  //   - acronyms and symbols:  VLAN, ITIL, C++, C#, Node.js, TCP/IP
  //   - capitalised tool names inside a sentence (English): Terraform, Jenkins
  //   - phrases that repeat in the post
  function extractUnchecked(masked, orig, lines, lineOf, lang) {
    var found = {};
    function skipLine(idx) { var l = lines[lineOf[idx]]; return !l || l.ctx === 'ignore' || l.heading; }
    function add(disp, kind, idx) {
      var k = disp.toLowerCase();
      var f = found[k] || (found[k] = { id: 'o:' + k, display: disp, key: k, count: 0, kind: kind, first: idx });
      f.count++;
    }
    function atSentenceStart(idx) {
      var line = lines[lineOf[idx]];
      var before = masked.slice(line.start, idx);
      if (/^[\s\u2022*#>\-\u2013\u2014\d.)]*$/.test(before)) return true;
      var m = /([.!?:;])\s*$/.exec(before);
      return !!m;
    }
    var m;

    // acronyms and symbol terms
    var tech = /(?<![\p{L}\p{N}])(?:\.NET|[A-Za-z][A-Za-z0-9]*(?:\+\+|#)|[A-Za-z][A-Za-z0-9]*\.(?:js|JS|NET|net|ts|py)|[A-Z][A-Z0-9]{1,7}(?:\/[A-Z][A-Z0-9]{1,7})+|[A-Z][A-Z0-9]{1,7})(?![\p{L}\p{N}])/gu;
    while ((m = tech.exec(masked)) !== null) {
      if (skipLine(m.index) || ABBR_SKIP.has(m[0].toUpperCase())) continue;
      if (/^[A-Z]{2,}$/.test(m[0]) && m[0].length > 5 && lines[lineOf[m.index]].end - lines[lineOf[m.index]].start === m[0].length) continue;
      add(m[0], 'term', m.index);
    }

    // capitalised tool names inside a sentence (English posts only: German nouns are all capitalised)
    // "Spring Boot" is one name, so neighbouring capitalised words are joined.
    if (lang === 'en') {
      var cap = /(?<![\p{L}\p{N}])[A-Z][a-z]{2,}(?:[A-Z][a-z]+)*(?: [A-Z][a-z]{2,}(?:[A-Z][a-z]+)*)*(?![\p{L}\p{N}])/gu;
      while ((m = cap.exec(masked)) !== null) {
        if (skipLine(m.index) || lineOf[m.index] === 0) continue;   // line 1 is usually just the job title
        var ws = m[0].split(' ');
        if (atSentenceStart(m.index)) {
          // "Design plans" starts a sentence, "Docker, Kubernetes and Terraform" is a list of tools
          var rest = orig.slice(m.index + m[0].length).split('\n')[0];
          var inList = ws.length === 1 && (rest.trim() === '' || /^[ \t]*(?:[,;\/]|(?:and|or|und|oder)\b)/i.test(rest));
          if (!inList) ws.shift();
        }
        function junk(w) { var l = w.toLowerCase(); return STOP_EN.has(l) || FILLER.has(l) || MONTHS.has(l); }
        while (ws.length && junk(ws[0])) ws.shift();
        while (ws.length && junk(ws[ws.length - 1])) ws.pop();
        if (!ws.length) continue;
        var phrase = ws.join(' ');
        if (ws.length === 1 && phrase.length < 4) continue;
        add(phrase, 'name', m.index);
      }
    }

    // phrases that repeat
    var toks = [];
    TOKEN_RX.lastIndex = 0;
    while ((m = TOKEN_RX.exec(masked)) !== null) toks.push({ t: m[0], i: m.index, e: m.index + m[0].length });
    function ok(t) {
      var l = t.t.toLowerCase();
      return l.length >= 4 && !STOP_EN.has(l) && !STOP_DE.has(l) && !FILLER.has(l) && !MONTHS.has(l) && !/^\d+$/.test(l);
    }
    var uni = {}, bi = {};
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (skipLine(t.i) || !ok(t)) continue;
      var k = t.t.toLowerCase();
      (uni[k] = uni[k] || { count: 0, disp: t.t, first: t.i }).count++;
      var n = toks[i + 1];
      if (n && ok(n) && /^[ \t]+$/.test(masked.slice(t.e, n.i))) {
        var k2 = k + ' ' + n.t.toLowerCase();
        (bi[k2] = bi[k2] || { count: 0, disp: t.t + ' ' + n.t, first: t.i }).count++;
      }
    }
    var reps = [];
    Object.keys(bi).forEach(function (k) { if (bi[k].count >= 2) reps.push({ key: k, disp: bi[k].disp, count: bi[k].count, n: 2, first: bi[k].first }); });
    Object.keys(uni).forEach(function (k) {
      // German: nouns are capitalised and ordinary words repeat a lot, so ask for more evidence
      var need = lang === 'de' ? 3 : 2;
      if (lang === 'de' && !/^\p{Lu}/u.test(uni[k].disp)) return;
      if (uni[k].count >= need) reps.push({ key: k, disp: uni[k].disp, count: uni[k].count, n: 1, first: uni[k].first }); });
    reps.sort(function (a, b) { return (b.count * (b.n === 2 ? 1.5 : 1)) - (a.count * (a.n === 2 ? 1.5 : 1)) || b.n - a.n || a.key.localeCompare(b.key); });
    var taken = [];
    reps.forEach(function (c) {
      if (taken.length >= 8) return;
      if (found[c.key]) return;
      if (c.n === 1 && taken.some(function (p) { return p.n === 2 && p.key.split(' ').indexOf(c.key) !== -1; })) return;
      taken.push(c);
      found[c.key] = { id: 'o:' + c.key, display: c.disp, key: c.key, count: c.count, kind: 'repeat', first: c.first };
    });

    // a one-word term that is part of a found phrase is not listed twice
    var out = Object.keys(found).map(function (k) { return found[k]; }).filter(function (f) {
      return !(f.kind === 'repeat' && f.key.indexOf(' ') === -1 && Object.keys(found).some(function (o) { return o !== f.key && o.split(' ').indexOf(f.key) !== -1; }));
    });
    out.sort(function (a, b) { return (b.kind === 'repeat' ? 0 : 1) - (a.kind === 'repeat' ? 0 : 1) || b.count - a.count || a.first - b.first; });
    return out.slice(0, 15);
  }

  // ------------------------------------------------------------- matching
  function findInResume(entry, text) {
    for (var i = 0; i < entry._rx.length; i++) {
      var a = entry._rx[i];
      a.rx.lastIndex = 0;
      var m = a.rx.exec(text);
      if (m) return m[0];
    }
    return null;
  }

  function evaluate(job, resumeText) {
    var text = expandEnumerations(resumeText || '');
    var terms = job.terms.map(function (t) {
      var hit = findInResume(t.entry || DICT[t.ei], text);
      var o = {}; for (var k in t) o[k] = t[k];
      o.matched = !!hit;
      o.resumeForm = hit;
      return o;
    });

    // unchecked terms: only report whether the resume mentions them. Never scored.
    var others = job.others.map(function (t) {
      var rx = buildRx(t.display);
      rx.lastIndex = 0;
      var o = {}; for (var k in t) o[k] = t[k];
      o.matched = rx.test(text);
      return o;
    });

    var W = { key: 2, bonus: 1 };
    var total = 0, got = 0, keyT = 0, keyM = 0, bonT = 0, bonM = 0, byCat = {};
    terms.forEach(function (t) {
      total += W[t.weight];
      var c = byCat[t.cat] || (byCat[t.cat] = { matched: 0, total: 0 });
      c.total++;
      if (t.weight === 'key') keyT++; else bonT++;
      if (t.matched) {
        got += W[t.weight]; c.matched++;
        if (t.weight === 'key') keyM++; else bonM++;
      }
    });
    return {
      lang: job.lang,
      terms: terms,
      others: others,
      score: {
        percent: total ? Math.round(100 * got / total) : 0,
        keyMatched: keyM, keyTotal: keyT, bonusMatched: bonM, bonusTotal: bonT,
        byCategory: byCat
      }
    };
  }

  // ------------------------------------------------------ resume editing
  var RES_SKILLS = new RegExp('^(skills?|technical skills?|key skills?|core (skills|competencies)|competencies|tools( & technologies)?|technologies|kenntnisse|fähigkeiten|fertigkeiten|kompetenzen|it[- ]kenntnisse|edv[- ]kenntnisse|fachkenntnisse|kernkompetenzen)' + P, 'iu');
  var RES_SUMMARY = new RegExp('^(summary|professional summary|profile|professional profile|about me|objective|profil|kurzprofil|zusammenfassung|über mich|berufsprofil)' + P, 'iu');
  var RES_HEAD = new RegExp('^(experience|work experience|professional experience|employment|education|languages?|certifications?|certificates|projects?|publications|interests|references|contact|berufserfahrung|werdegang|ausbildung|bildung|sprachen|zertifikate|projekte|interessen|weiterbildung|kontakt|skills?|technical skills?|key skills?|core (skills|competencies)|competencies|tools|technologies|kenntnisse|fähigkeiten|fertigkeiten|kompetenzen|it[- ]kenntnisse|edv[- ]kenntnisse|fachkenntnisse|kernkompetenzen|summary|professional summary|profile|professional profile|about me|objective|profil|kurzprofil|zusammenfassung|über mich|berufsprofil)' + P, 'iu');
  var BULLET = /^\s*([-*\u2022\u25AA\u25CF\u00B7\u2013])\s+/;

  function headingText(line) { return line.trim().replace(/^[#>*_\s-]+/, '').replace(/[:*_\s]+$/, ''); }
  function isHeading(line) {
    var t = line.trim();
    if (!t || BULLET.test(t)) return false;
    var c = headingText(line);
    return c.length > 0 && c.length <= 40 && c.split(/\s+/).length <= 5 && !/[.!?]$/.test(c) && RES_HEAD.test(c);
  }

  function findSections(resumeText) {
    var lines = (resumeText || '').replace(/\r\n?/g, '\n').split('\n');
    var s = { skillsIdx: -1, summaryIdx: -1 };
    for (var i = 0; i < lines.length; i++) {
      if (!isHeading(lines[i])) continue;
      var c = headingText(lines[i]);
      if (s.skillsIdx < 0 && RES_SKILLS.test(c)) s.skillsIdx = i;
      if (s.summaryIdx < 0 && RES_SUMMARY.test(c)) s.summaryIdx = i;
    }
    return { skills: s.skillsIdx >= 0, summary: s.summaryIdx >= 0, skillsIdx: s.skillsIdx, summaryIdx: s.summaryIdx };
  }

  function sentenceFor(term, lang) {
    return lang === 'de' ? 'Praktische Erfahrung mit ' + term + '.' : 'Hands-on experience with ' + term + '.';
  }

  /*
   * changes: [{ text, placement: 'skills' | 'summary', sentence? }]
   * Returns { lines: [[{t, add}]], text }. `add` marks inserted text so the UI
   * can highlight it. Nothing is added that is not in `changes`.
   */
  function applyChanges(resumeText, changes, opts) {
    opts = opts || {};
    var lang = opts.lang || detectLanguage(resumeText);
    var raw = (resumeText || '').replace(/\r\n?/g, '\n').split('\n');
    var lines = raw.map(function (l) { return [{ t: l, add: false }]; });
    var sec = findSections(resumeText);
    var appends = [], inserts = [];

    var skillTerms = [], summarySentences = [];
    (changes || []).forEach(function (c) {
      if (c.placement === 'summary' && sec.summary) summarySentences.push(c.sentence || sentenceFor(c.text, lang));
      else if (skillTerms.indexOf(c.text) === -1) skillTerms.push(c.text);
    });

    // Summary: append to the end of the first paragraph under the heading.
    if (summarySentences.length) {
      var i = sec.summaryIdx + 1;
      while (i < raw.length && !raw[i].trim()) i++;
      if (i >= raw.length || isHeading(raw[i])) {
        inserts.push({ after: sec.summaryIdx, lines: [summarySentences.join(' ')] });
      } else {
        var last = i;
        while (last + 1 < raw.length && raw[last + 1].trim() && !isHeading(raw[last + 1])) last++;
        appends.push({ idx: last, text: ' ' + summarySentences.join(' ') });
      }
    }

    // Skills: extend the existing list, or add a short new section.
    if (skillTerms.length) {
      if (sec.skills) {
        var start = sec.skillsIdx + 1, end = start;
        while (end < raw.length && !isHeading(raw[end])) end++;
        var lastIdx = -1;
        for (var k = end - 1; k >= start; k--) { if (raw[k].trim()) { lastIdx = k; break; } }
        if (lastIdx < 0) {
          inserts.push({ after: sec.skillsIdx, lines: [skillTerms.join(', ')] });
        } else {
          var bulletMatch = BULLET.exec(raw[lastIdx]);
          var bulletStyle = false;
          for (var b = start; b < end; b++) if (raw[b].trim() && BULLET.test(raw[b])) bulletStyle = true;
          if (bulletStyle) {
            var prefix = bulletMatch ? bulletMatch[1] + ' ' : '\u2022 ';
            inserts.push({ after: lastIdx, lines: [prefix + skillTerms.join(', ')] });
          } else {
            var sep = raw[lastIdx].indexOf(' | ') !== -1 ? ' | ' : ', ';
            var stripped = raw[lastIdx].replace(/[,;|\s]+$/, '');
            lines[lastIdx] = [{ t: stripped, add: false }, { t: sep + skillTerms.join(sep), add: true }];
          }
        }
      } else {
        inserts.push({ after: raw.length - 1, lines: ['', lang === 'de' ? 'Kenntnisse' : 'Key skills', skillTerms.join(', ')], isNewSection: true });
      }
    }

    appends.forEach(function (a) { lines[a.idx].push({ t: a.text, add: true }); });
    inserts.sort(function (x, y) { return y.after - x.after; });
    inserts.forEach(function (ins) {
      var segs = ins.lines.map(function (l, n) { return [{ t: l, add: !(ins.isNewSection && n === 0) && l !== '' }]; });
      Array.prototype.splice.apply(lines, [ins.after + 1, 0].concat(segs));
    });

    var out = lines.map(function (segs) { return segs.map(function (s) { return s.t; }).join(''); }).join('\n');
    return { lines: lines, text: out };
  }

  root.ResumeFit = {
    analyzeJob: analyzeJob,
    evaluate: evaluate,
    applyChanges: applyChanges,
    findSections: findSections,
    detectLanguage: detectLanguage,
    sentenceFor: sentenceFor,
    knows: knows,
    areas: areas,
    parseKeywordsFile: parseKeywordsFile,
    buildKeywordsFile: buildKeywordsFile,
    buildLibraryFile: buildLibraryFile,
    size: { skills: DICT.length }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
