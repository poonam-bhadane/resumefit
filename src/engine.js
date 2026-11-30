/*
 * engine.js: the matching engine behind ResumeFit.
 *
 * No AI and no network. Pure functions on plain text, so it runs the same in
 * the browser and in Node (see tests/run-tests.js).
 *
 *   analyzeJob(jobText)                 -> what the job post asks for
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
 *   3. Frequent leftover phrases are listed separately and never scored.
 */
(function (root) {
  'use strict';

  var DICT = root.ResumeFitDictionary || [];

  // ---------------------------------------------------------------- helpers
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }

  // Build a case-insensitive regex for one alias (see dictionary.js for rules).
  function buildRx(alias) {
    var sub = alias.charAt(0) === '~';
    var a = sub ? alias.slice(1) : alias;
    var body = a.split(/[\s\-]+/).filter(Boolean).map(esc).join('[\\s\\-]*').replace(/'/g, "['\u2019]");
    var suffix = (!sub && a.length >= 5 && /[\p{L}]$/u.test(a)) ? '(?:s|es|n|en|er|e|ing)?' : '';
    var pre = sub ? '' : '(?<![\\p{L}\\p{N}])';
    var post = sub ? '' : '(?![\\p{L}\\p{N}])';
    return new RegExp(pre + body + suffix + post, 'giu');
  }

  DICT.forEach(function (entry) {
    entry._rx = entry.aliases.map(function (al) {
      return { alias: al.charAt(0) === '~' ? al.slice(1) : al, rx: buildRx(al) };
    });
  });

  var TOKEN_RX = /[\p{L}\p{N}][\p{L}\p{N}'\u2019]*(?:-[\p{L}\p{N}]+)*/gu;

  function words(list) { return new Set(list.split(/\s+/)); }

  var STOP_EN = words('a an the and or but if then else of to in on at by for with from as is are was were be been being this that these those it its you your we our they their he she his her not no yes can could should would may might will shall do does did have has had than so such into over under about across per via also more most other some any all each both few many much own same very just only etc what who how when where which while within without including');
  var STOP_DE = words('der die das den dem des ein eine einen einem einer eines und oder aber wenn dann als wie zu zum zur im in am an auf aus bei mit nach von vor für über unter durch gegen ohne um ist sind war waren sein wird werden wurde haben hat hatte kann können soll sollen muss müssen nicht kein keine keinen auch noch nur schon sehr sowie bzw dass daß dies diese dieser dieses wir sie ihr ihre ihren ihrem ihrer du dich dir dein deine deinen deinem deiner uns unser unsere unseren unserem euch euer eure man es er sich was wer wo wann welche welcher innerhalb');
  var FILLER = words('work working works team teams role roles job jobs position company companies experience experienced years year ability able strong skills skill knowledge understanding looking opportunity benefits salary apply application please candidate candidates responsibilities responsibility requirements requirement qualifications qualification preferred required plus excellent good great ideal related relevant minimum least gmbh genders new help join part clients client business projects project environment tasks task daily support offer erfahrung erfahrungen kenntnisse kenntnis unternehmen aufgaben aufgabe bewerbung bewerben mitarbeiter stelle jahre jahren jahr gute guter gutes guten sehr sowie unser unsere bieten suchen sofort vollzeit teilzeit standort arbeiten arbeit bringst mitbringen profil freude bereich bereiche möglichkeit möglichkeiten verantwortung tätigkeit tätigkeiten themen thema kunden kunde projekte projekt umfeld team-mitglied zukünftig mindestens idealerweise wünschenswert vorteil');

  var EN_MARK = words('the and of to with you we our your will for are is in an this that as');
  var DE_MARK = words('und der die das mit für wir sie du dein deine ihre ist von zu im bei auch eine einen oder sowie unser unsere ein nicht wird');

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
  function analyzeJob(jobText) {
    var text = (jobText || '').replace(/\r\n?/g, '\n');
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
    terms.sort(function (a, b) {
      return (a.weight === b.weight ? 0 : a.weight === 'key' ? -1 : 1) || b.count - a.count || a.display.localeCompare(b.display);
    });

    // 4. leftover frequent phrases (not scored)
    var masked = text.split('');
    accepted.forEach(function (h) { for (var i = h.start; i < h.end; i++) masked[i] = ' '; });
    var others = extractOthers(masked.join(''), lines, lineOf);

    return { lang: lang, terms: terms, others: others, length: text.length };
  }

  function extractOthers(masked, lines, lineOf) {
    var toks = [], m;
    TOKEN_RX.lastIndex = 0;
    while ((m = TOKEN_RX.exec(masked)) !== null) toks.push({ t: m[0], i: m.index, e: m.index + m[0].length });
    function ok(t) {
      var l = t.t.toLowerCase();
      return l.length >= 4 && !STOP_EN.has(l) && !STOP_DE.has(l) && !FILLER.has(l) && !/^\d+$/.test(l);
    }
    var uni = {}, bi = {};
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (lines[lineOf[t.i]].ctx === 'ignore' || !ok(t)) continue;
      var k = t.t.toLowerCase();
      (uni[k] = uni[k] || { count: 0, disp: t.t }).count++;
      var n = toks[i + 1];
      if (n && ok(n) && /^[ \t]+$/.test(masked.slice(t.e, n.i))) {
        var k2 = k + ' ' + n.t.toLowerCase();
        (bi[k2] = bi[k2] || { count: 0, disp: t.t + ' ' + n.t }).count++;
      }
    }
    var cands = [];
    Object.keys(bi).forEach(function (k) { if (bi[k].count >= 2) cands.push({ key: k, disp: bi[k].disp, count: bi[k].count, n: 2 }); });
    Object.keys(uni).forEach(function (k) { if (uni[k].count >= 2) cands.push({ key: k, disp: uni[k].disp, count: uni[k].count, n: 1 }); });
    cands.sort(function (a, b) { return (b.count * (b.n === 2 ? 1.5 : 1)) - (a.count * (a.n === 2 ? 1.5 : 1)) || b.n - a.n || a.key.localeCompare(b.key); });
    var picked = [];
    cands.forEach(function (c) {
      if (picked.length >= 10) return;
      if (c.n === 1 && picked.some(function (p) { return p.n === 2 && p.key.split(' ').indexOf(c.key) !== -1; })) return;
      picked.push(c);
    });
    return picked.map(function (c) { return { id: 'o:' + c.key, display: c.disp, key: c.key, n: c.n, count: c.count }; });
  }

  // ------------------------------------------------------------- matching
  function stem(w) {
    w = w.toLowerCase();
    var sufs = ['ungen', 'ings', 'ing', 'ed', 'es', 'en', 'er', 'e', 's', 'n'];
    for (var i = 0; i < sufs.length; i++) {
      var s = sufs[i];
      if (w.length - s.length >= 4 && w.slice(-s.length) === s) return w.slice(0, -s.length);
    }
    return w;
  }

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
    var text = resumeText || '';
    var terms = job.terms.map(function (t) {
      var hit = findInResume(DICT[t.ei], text);
      var o = {}; for (var k in t) o[k] = t[k];
      o.matched = !!hit;
      o.resumeForm = hit;
      return o;
    });

    var stems = new Set();
    (text.match(TOKEN_RX) || []).forEach(function (w) { stems.add(stem(w)); });
    var others = job.others.map(function (t) {
      var parts = t.key.split(' ');
      var o = {}; for (var k in t) o[k] = t[k];
      o.matched = parts.every(function (p) { return stems.has(stem(p)); });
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
    size: { skills: DICT.length }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
