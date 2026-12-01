/*
 * app.js: wires the page to the engine (src/engine.js).
 * Everything happens in the browser. Nothing is sent anywhere and nothing is
 * stored: no cookies, no localStorage, no network requests.
 */
(function () {
  'use strict';

  var R = window.ResumeFit, S = window.ResumeFitSamples;
  var CIRC = 339.292;
  var state = { job: null, base: null, resume: '', picks: {}, applied: null, after: null, resumeLang: 'en',
    saved: { keywords: [], skills: [] }, fileName: '', dirty: false };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------ small UI bits
  var toastTimer;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function showMsg(text) {
    var m = $('msg');
    if (!text) { m.classList.add('hidden'); m.textContent = ''; return; }
    m.textContent = text;
    m.classList.remove('hidden');
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  function animateNumber(el, to) {
    var from = parseInt(el.getAttribute('data-v') || '0', 10);
    el.setAttribute('data-v', to);
    if (reduceMotion || from === to) { el.textContent = to; return; }
    var start = null, dur = 700;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function updateInputMeta() {
    var jd = $('jd').value, rs = $('resume').value;
    $('jdCount').textContent = jd.length.toLocaleString('en-US') + ' characters';
    $('resumeCount').textContent = rs.length.toLocaleString('en-US') + ' characters';
    setLangBadge('jdLang', jd, 'post');
    setLangBadge('resumeLang', rs, 'resume');
  }
  function setLangBadge(id, text, noun) {
    var b = $(id);
    if (text.trim().length < 60) { b.classList.add('hidden'); return; }
    b.textContent = (R.detectLanguage(text) === 'de' ? 'German ' : 'English ') + noun;
    b.classList.remove('hidden');
  }

  // ----------------------------------------------------------------- analysis
  function parseExtras() {
    return $('extraKw').value.split(/[,;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 30);
  }

  function analyze(opts) {
    opts = opts || {};
    var jd = $('jd').value.trim();
    var resume = $('resume').value;
    showMsg('');
    if (!jd) { showMsg('Paste the job description first.'); $('jd').focus(); return; }
    if (!resume.trim()) { showMsg('Paste your resume as well. It stays in your browser.'); $('resume').focus(); return; }
    if (jd.length < 60) { showMsg('That job description is very short. Paste the full posting for a useful result.'); return; }

    var job = R.analyzeJob(jd, { extra: parseExtras(), vocab: state.saved.keywords });
    if (!job.terms.length) {
      $('results').classList.add('hidden');
      var seen = job.others.slice(0, 6).map(function (o) { return o.display; });
      showMsg('None of the library skills were found in this post, so there is no score to show. ' +
        (seen.length ? 'Terms I noticed: ' + seen.join(', ') + '. If these are skills, type them into "Extra keywords for this job" and analyze again.'
                     : 'Type the skills the job asks for into "Extra keywords for this job" and analyze again. Also check that you pasted the full text.'));
      $('extraKw').focus();
      return;
    }
    state.job = job;
    state.resume = resume;
    state.resumeLang = R.detectLanguage(resume);
    state.base = R.evaluate(job, resume);
    if (!opts.keepPicks) state.picks = {};

    $('results').classList.remove('hidden');
    renderMissing();
    renderChips();
    recompute(true);
    if (opts.scroll !== false) {
      setTimeout(function () { $('results').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); }, 60);
    }
  }

  // Apply the confirmed skills and refresh score + output.
  function recompute(first) {
    var changes = [];
    state.base.terms.forEach(function (t) {
      var p = state.picks[t.id];
      if (!t.matched && p && p.have) changes.push({ text: t.insertion, placement: p.placement, sentence: p.sentence });
    });
    state.applied = R.applyChanges(state.resume, changes, { lang: state.resumeLang });
    state.after = R.evaluate(state.job, state.applied.text);
    state.changeCount = changes.length;
    renderScore(first);
    renderOutput();
    renderSaved();
    updateAddSaved();
  }

  // -------------------------------------------------------------------- score
  function verdict(p) {
    if (p >= 80) return 'Strong match';
    if (p >= 60) return 'Good match';
    if (p >= 40) return 'Partial match';
    return 'Low match';
  }

  function renderScore(first) {
    var a = state.after.score, b = state.base.score;
    animateNumber($('scoreNum'), a.percent);
    var fg = $('ringFg');
    if (first) fg.style.strokeDashoffset = CIRC;
    requestAnimationFrame(function () { requestAnimationFrame(function () { fg.style.strokeDashoffset = CIRC * (1 - a.percent / 100); }); });

    $('scoreTitle').textContent = verdict(a.percent);
    $('scoreSub').textContent = 'Based on ' + (a.keyTotal + a.bonusTotal) + ' skills found in the ' + (state.job.lang === 'de' ? 'German' : 'English') + ' job post. Key requirements count double.';
    var d = $('scoreDelta');
    if (a.percent > b.percent) {
      d.textContent = '+' + (a.percent - b.percent) + ' points from your confirmed additions (was ' + b.percent + '%)';
      d.classList.remove('hidden');
    } else { d.classList.add('hidden'); }

    var unchecked = state.base.others.length, few = (a.keyTotal + a.bonusTotal) < 6;
    var cv = $('scoreCaveat'), parts = [];
    if (unchecked) parts.push(unchecked + (unchecked === 1 ? ' term in the post is' : ' terms in the post are') + ' not in the skills library and not part of this score (see "Not checked" below).');
    if (few) parts.push('Only ' + (a.keyTotal + a.bonusTotal) + ' skills were recognised, so treat this score as a weak signal.');
    cv.textContent = parts.join(' ');
    cv.classList.toggle('hidden', !parts.length);

    $('scoreStats').innerHTML =
      '<li><span class="dot key"></span><b>' + a.keyMatched + ' / ' + a.keyTotal + '</b> key requirements on your resume</li>' +
      '<li><span class="dot bonus"></span><b>' + a.bonusMatched + ' / ' + a.bonusTotal + '</b> nice-to-haves on your resume</li>';

    var cats = Object.keys(a.byCategory).sort(function (x, y) { return a.byCategory[y].total - a.byCategory[x].total || x.localeCompare(y); });
    var html = cats.map(function (c) {
      var v = a.byCategory[c], pct = Math.round(100 * v.matched / v.total);
      return '<div class="cat-row"><span class="name">' + esc(c) + '</span><span class="num">' + v.matched + ' / ' + v.total + '</span><div class="bar"><i data-w="' + pct + '"></i></div></div>';
    }).join('');
    $('catBars').innerHTML = html;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      Array.prototype.forEach.call($('catBars').querySelectorAll('i'), function (i) { i.style.width = i.getAttribute('data-w') + '%'; });
    }); });
  }

  // ------------------------------------------------------- missing skill cards
  function renderMissing() {
    var missing = state.base.terms.filter(function (t) { return !t.matched; });
    $('missingCount').textContent = missing.length;
    $('missingEmpty').classList.toggle('hidden', missing.length > 0);
    var sec = R.findSections(state.resume);
    $('missingList').innerHTML = missing.map(function (t) { return cardHtml(t, sec); }).join('');
    updateAddSaved();
  }

  function metaText(t) {
    var times = t.count + (t.count === 1 ? ' time' : ' times');
    if (t.custom) return 'Your keyword &middot; ' + (t.count ? 'mentioned ' + times + ' in the post' : 'not found in the post text');
    if (t.userAdded && !t.count) return esc(t.cat) + ' &middot; added by you &middot; not named in the post';
    return esc(t.cat) + ' &middot; mentioned ' + times + ' &middot; the post says "' + esc(t.insertion) + '"';
  }

  function cardHtml(t, sec) {
    var p = state.picks[t.id] || {};
    var placement = p.placement || 'skills';
    var sentence = p.sentence != null ? p.sentence : R.sentenceFor(t.insertion, state.resumeLang);
    var note = !sec.skills ? 'No Skills section found, so a short "' + (state.resumeLang === 'de' ? 'Kenntnisse' : 'Key skills') + '" line will be added at the end.' : 'Added to the end of your Skills list.';
    return '' +
      '<div class="kw-card' + (p.have ? ' on' : '') + '" data-id="' + esc(t.id) + '">' +
        '<div class="kw-top">' +
          '<span class="kw-name">' + esc(t.display) + '</span>' +
          '<span class="tag ' + t.weight + '">' + (t.weight === 'key' ? 'Key requirement' : 'Nice to have') + '</span>' +
          (t.userAdded ? '<span class="tag you">Added by you</span>' : '') +
          (t.saved ? '<span class="tag saved">Saved keyword</span>' : '') +
          (savedSkillIds()[t.id] ? '<span class="tag saved">You confirmed this before</span>' : '') +
        '</div>' +
        '<p class="kw-meta">' + metaText(t) + '</p>' +
        '<label class="confirm"><input type="checkbox" data-have="' + esc(t.id) + '"' + (p.have ? ' checked' : '') + '> I really have this experience</label>' +
        '<div class="opts' + (p.have ? '' : ' hidden') + '">' +
          '<div class="seg" role="radiogroup" aria-label="Where to add ' + esc(t.display) + '">' +
            '<label><input type="radio" name="pl-' + esc(t.id) + '" value="skills" data-place="' + esc(t.id) + '"' + (placement === 'skills' ? ' checked' : '') + '><span>Skills list</span></label>' +
            '<label><input type="radio" name="pl-' + esc(t.id) + '" value="summary" data-place="' + esc(t.id) + '"' + (placement === 'summary' ? ' checked' : '') + (sec.summary ? '' : ' disabled') + '><span>Summary sentence</span></label>' +
          '</div>' +
          '<input class="sentence' + (placement === 'summary' ? '' : ' hidden') + '" type="text" data-sentence="' + esc(t.id) + '" value="' + esc(sentence) + '" aria-label="Sentence to add to your summary">' +
          '<p class="opt-note" data-note="' + esc(t.id) + '">' + (placement === 'summary' ? 'Edit the sentence so it is accurate. It is added to your summary.' : esc(note)) + (sec.summary ? '' : ' (No Summary section found, so the summary option is off.)') + '</p>' +
        '</div>' +
      '</div>';
  }

  function pick(id) {
    var base = state.base.terms.filter(function (t) { return t.id === id; })[0];
    return state.picks[id] || (state.picks[id] = { have: false, placement: 'skills', sentence: R.sentenceFor(base.insertion, state.resumeLang) });
  }

  function onListChange(e) {
    var el = e.target, id;
    if ((id = el.getAttribute('data-have'))) {
      var p = pick(id);
      p.have = el.checked;
      var card = el.closest('.kw-card');
      card.classList.toggle('on', p.have);
      card.querySelector('.opts').classList.toggle('hidden', !p.have);
      recompute(false);
    } else if ((id = el.getAttribute('data-place'))) {
      var q = pick(id);
      q.placement = el.value;
      var c = el.closest('.kw-card');
      c.querySelector('.sentence').classList.toggle('hidden', q.placement !== 'summary');
      var sec = R.findSections(state.resume);
      c.querySelector('[data-note]').textContent = q.placement === 'summary'
        ? 'Edit the sentence so it is accurate. It is added to your summary.'
        : (sec.skills ? 'Added to the end of your Skills list.' : 'No Skills section found, so a short line will be added at the end.');
      recompute(false);
    }
  }
  function onListInput(e) {
    var id = e.target.getAttribute('data-sentence');
    if (!id) return;
    pick(id).sentence = e.target.value;
    recompute(false);
  }

  // --------------------------------------------------------------- chips, output
  function renderChips() {
    var matched = state.base.terms.filter(function (t) { return t.matched; });
    $('matchedCount').textContent = matched.length;
    $('matchedChips').innerHTML = matched.length
      ? matched.map(function (t) { return '<span class="chip ok" title="' + esc(t.cat) + '">' + esc(t.display) + (t.weight === 'bonus' ? ' <small>nice to have</small>' : '') + '</span>'; }).join('')
      : '<p class="hint">No skills from the post were found on your resume yet.</p>';

    $('otherCount').textContent = state.base.others.length;
    $('otherChips').className = state.base.others.length ? 'uc-list' : 'chips';
    $('otherChips').innerHTML = state.base.others.length
      ? state.base.others.map(function (t) {
          return '<div class="uc"><span class="uc-name">' + esc(t.display) + '</span><small>&times;' + t.count + '</small>' +
            '<span class="state ' + (t.matched ? 'ok' : 'no') + '">' + (t.matched ? 'on your resume' : 'not on your resume') + '</span>' +
            '<button type="button" class="uc-add" data-addkw="' + esc(t.display) + '" aria-label="Score ' + esc(t.display) + '">+ Score it</button></div>';
        }).join('')
      : '<p class="hint">Nothing unknown found. Every term the post repeats is covered by the library.</p>';
  }

  function renderOutput() {
    var html = state.applied.lines.map(function (segs) {
      return segs.map(function (s) { return s.add ? '<mark>' + esc(s.t) + '</mark>' : esc(s.t); }).join('');
    }).join('\n');
    $('outPre').innerHTML = html;
    $('outHint').textContent = state.changeCount
      ? state.changeCount + (state.changeCount === 1 ? ' addition' : ' additions') + ' highlighted in green. Read them once more, then copy the text back into your resume.'
      : 'Your resume as pasted. Confirm skills above and the additions appear here, highlighted.';
  }

  // ------------------------------------------------------------------ actions
  function setSample(which) {
    if (which === 'en' || which === 'de') $('extraKw').value = '';
    if (which === 'en') $('jd').value = S.jobEN;
    if (which === 'de') $('jd').value = S.jobDE;
    if (which === 'resume') $('resume').value = S.resume;
    updateInputMeta();
  }

  function runDemo(lang, scroll) {
    setSample(lang === 'de' ? 'de' : 'en');
    setSample('resume');
    analyze({ scroll: scroll });
  }

  // -------------------------------------------------------------- my keywords file
  // The page keeps nothing. Words and confirmed skills live in memory until the user saves them to a file.
  function sameWord(a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); }

  function savedSkillIds() {
    var m = {};
    state.saved.skills.forEach(function (s) { m[s.id] = true; });
    return m;
  }

  function updateAddSaved() {
    var btn = $('addSaved');
    if (!state.base) { btn.classList.add('hidden'); return; }
    var ids = savedSkillIds();
    var left = state.base.terms.filter(function (t) { return !t.matched && ids[t.id] && !(state.picks[t.id] && state.picks[t.id].have); }).length;
    btn.textContent = 'Tick my ' + left + ' saved ' + (left === 1 ? 'skill' : 'skills') + ' that appear here';
    btn.classList.toggle('hidden', left === 0);
  }

  // Ticks nothing by itself: only when the user presses the button, and the user still reads each card.
  function addSavedSkills() {
    var ids = savedSkillIds(), n = 0;
    state.base.terms.forEach(function (t) {
      if (t.matched || !ids[t.id]) return;
      var p = pick(t.id);
      if (!p.have) { p.have = true; p.placement = 'skills'; n++; }
    });
    renderMissing();
    recompute(false);
    toast(n ? n + (n === 1 ? ' saved skill ticked' : ' saved skills ticked') + '. Check that each one is true for this job.' : 'Nothing to tick');
  }

  // Everything worth saving right now: what is saved already, new words typed for this job,
  // and skills ticked in this session. Words the library already knows are skills, not new words.
  function collect() {
    var keywords = state.saved.keywords.slice(), skills = state.saved.skills.slice();
    function addKeyword(k) {
      if (k && !R.knows(k) && !keywords.some(function (x) { return sameWord(x, k); })) keywords.push(k);
    }
    parseExtras().forEach(addKeyword);
    if (state.base) {
      state.base.terms.forEach(function (t) {
        var p = state.picks[t.id];
        if (t.matched || !p || !p.have) return;
        if (!skills.some(function (s) { return s.id === t.id; })) skills.push({ id: t.id, name: t.display });
        if (t.custom) addKeyword(t.display);
      });
    }
    return { keywords: keywords, skills: skills };
  }

  function renderSaved() {
    var k = state.saved.keywords, s = state.saved.skills, total = k.length + s.length;
    var c = collect(), pending = (c.keywords.length - k.length) + (c.skills.length - s.length);
    $('kwCount').textContent = total;
    var st = $('kwStatus');
    if (!total && !pending) {
      st.className = 'mykw-status';
      st.textContent = 'No keywords yet. Add keywords or confirm skills, then press Save file.';
    } else {
      var msg = k.length + (k.length === 1 ? ' keyword' : ' keywords') + ' and ' + s.length + (s.length === 1 ? ' skill' : ' skills') + ' in the list' + (state.fileName ? ' (from ' + state.fileName + ')' : '') + '.';
      if (pending > 0) msg += ' ' + pending + ' new, not saved to a file yet. Press Save file.';
      else if (state.dirty) msg += ' You changed the list: press Save file to keep it.';
      st.className = 'mykw-status' + ((pending > 0 || state.dirty) ? ' warn' : '');
      st.textContent = msg;
    }
    $('kwList').innerHTML =
      k.map(function (w) { return '<span class="kw-chip">' + esc(w) + '<button type="button" data-rmkw="' + esc(w) + '" aria-label="Remove keyword ' + esc(w) + '">&times;</button></span>'; }).join('') +
      s.map(function (x) { return '<span class="kw-chip skill">&#10003; ' + esc(x.name) + '<button type="button" data-rmskill="' + esc(x.id) + '" aria-label="Remove skill ' + esc(x.name) + '">&times;</button></span>'; }).join('');
    $('kwClear').classList.toggle('hidden', !total);
  }

  function refreshResults() {
    if (state.job) analyze({ scroll: false, keepPicks: true }); else updateAddSaved();
  }

  function onKeywordsFile(e) {
    var file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    var st = $('kwStatus');
    function fail(text) { st.className = 'mykw-status err'; st.textContent = text; }
    if (file.size > 200 * 1024) { fail('That file is too large to be a ResumeFit keywords file.'); return; }
    var reader = new FileReader();
    reader.onerror = function () { fail('The file could not be read.'); };
    reader.onload = function () {
      var r = R.parseKeywordsFile(String(reader.result || ''));
      if (r.error) { fail(r.error); return; }
      r.keywords.forEach(function (w) { if (!state.saved.keywords.some(function (x) { return sameWord(x, w); })) state.saved.keywords.push(w); });
      r.skills.forEach(function (x) { if (!state.saved.skills.some(function (y) { return y.id === x.id; })) state.saved.skills.push(x); });
      state.fileName = file.name;
      state.dirty = false;
      renderSaved();
      refreshResults();
      toast('Loaded ' + r.keywords.length + (r.keywords.length === 1 ? ' keyword' : ' keywords') + ' and ' + r.skills.length + (r.skills.length === 1 ? ' skill' : ' skills'));
    };
    reader.readAsText(file);
  }

  function saveKeywordsFile() {
    var c = collect();
    if (!c.keywords.length && !c.skills.length) { toast('Nothing to save yet. Add a keyword or confirm a skill first.'); return; }
    state.saved = c;
    var blob = new Blob([R.buildKeywordsFile(c)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'resumefit-my-keywords.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
    state.fileName = a.download;
    state.dirty = false;
    renderSaved();
    refreshResults();
    toast('Saved ' + c.keywords.length + ' keywords and ' + c.skills.length + ' skills. Keep the file safe.');
  }

  function copyLibraryFile() {
    var words = collect().keywords;
    if (!words.length) { toast('No new words to copy yet. Add keywords, or load your keywords file.'); return; }
    copyText(R.buildLibraryFile(words, $('kwArea').value)).then(
      function () { toast('Library file copied. Replace src/dictionary-mine.js with it and upload.'); },
      function () { toast('Copy failed. Allow clipboard access and try again.'); });
  }

  function initKeywordsCard() {
    var areas = ['Your keywords'].concat(R.areas().filter(function (a) { return a !== 'Your keywords'; }));
    $('kwArea').innerHTML = areas.map(function (a) { return '<option value="' + esc(a) + '">' + esc(a) + '</option>'; }).join('');
    $('kwFile').addEventListener('change', onKeywordsFile);
    $('kwSave').addEventListener('click', saveKeywordsFile);
    $('kwLib').addEventListener('click', copyLibraryFile);
    $('kwClear').addEventListener('click', function () {
      state.saved = { keywords: [], skills: [] }; state.fileName = ''; state.dirty = false;
      renderSaved(); refreshResults();
      toast('List cleared. A file you saved earlier is not changed.');
    });
    $('kwList').addEventListener('click', function (e) {
      var kw = e.target.closest('[data-rmkw]'), sk = e.target.closest('[data-rmskill]');
      if (kw) { var w = kw.getAttribute('data-rmkw'); state.saved.keywords = state.saved.keywords.filter(function (x) { return !sameWord(x, w); }); }
      else if (sk) { var id = sk.getAttribute('data-rmskill'); state.saved.skills = state.saved.skills.filter(function (x) { return x.id !== id; }); }
      else return;
      state.dirty = true;
      renderSaved(); refreshResults();
    });
    $('addSaved').addEventListener('click', addSavedSkills);
    $('extraKw').addEventListener('input', renderSaved);
    renderSaved();
  }

  function init() {
    $('libCount').textContent = R.size.skills;
    initKeywordsCard();
    ['jd', 'resume'].forEach(function (id) {
      $(id).addEventListener('input', updateInputMeta);
      $(id).addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); analyze(); } });
    });
    $('analyzeBtn').addEventListener('click', function () { analyze(); });
    $('sampleEN').addEventListener('click', function () { setSample('en'); });
    $('sampleDE').addEventListener('click', function () { setSample('de'); });
    $('sampleResume').addEventListener('click', function () { setSample('resume'); });
    $('clearJd').addEventListener('click', function () { $('jd').value = ''; updateInputMeta(); $('jd').focus(); });
    $('clearResume').addEventListener('click', function () { $('resume').value = ''; updateInputMeta(); $('resume').focus(); });
    $('clearAll').addEventListener('click', function () {
      $('jd').value = ''; $('resume').value = ''; $('extraKw').value = ''; updateInputMeta(); showMsg('');
      $('results').classList.add('hidden'); state.job = null; state.picks = {};
      window.scrollTo({ top: $('workspace').offsetTop - 70, behavior: reduceMotion ? 'auto' : 'smooth' });
      toast('Cleared');
    });
    $('heroDemo').addEventListener('click', function () { runDemo('en', true); });

    $('otherChips').addEventListener('click', function (e) {
      var b = e.target.closest('[data-addkw]');
      if (!b) return;
      var kw = b.getAttribute('data-addkw'), have = parseExtras().map(function (s) { return s.toLowerCase(); });
      if (have.indexOf(kw.toLowerCase()) === -1) $('extraKw').value = (parseExtras().concat(kw)).join(', ');
      analyze({ scroll: false, keepPicks: true });
      toast('"' + kw + '" is now scored');
    });
    $('extraKw').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); analyze({ keepPicks: true, scroll: false }); } });
    $('missingList').addEventListener('change', onListChange);
    $('missingList').addEventListener('input', onListInput);

    $('copyBtn').addEventListener('click', function () {
      copyText(state.applied.text).then(function () { toast('Resume copied'); }, function () { toast('Copy failed. Select the text and copy manually.'); });
    });
    $('dlBtn').addEventListener('click', function () {
      var blob = new Blob([state.applied.text], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'resume-tailored.txt';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
      toast('Downloaded resume-tailored.txt');
    });
    $('copyKwBtn').addEventListener('click', function () {
      var list = state.base.terms.filter(function (t) { return !t.matched; }).map(function (t) { return t.insertion; });
      if (!list.length) { toast('Nothing is missing'); return; }
      copyText(list.join(', ')).then(function () { toast('Missing keywords copied'); }, function () { toast('Copy failed'); });
    });
    $('resetBtn').addEventListener('click', function () {
      state.picks = {};
      renderMissing();
      recompute(false);
      toast('Changes undone');
    });

    var demo = new URLSearchParams(window.location.search).get('demo');
    var extra = new URLSearchParams(window.location.search).get('extra');
    if (demo === 'en' || demo === 'de') {
      setSample(demo); setSample('resume');
      if (extra) $('extraKw').value = extra;
      analyze({ scroll: false });
    }
    updateInputMeta();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
