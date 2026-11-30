# ResumeFit

Match your resume to a job post, honestly. Paste a job description and your resume. ResumeFit finds the skills the job asks for, shows which ones your resume is missing, and helps you add only the ones you can truly claim. It works with English and German job posts.

- **No AI.** The matching is rule-based and you can read every rule.
- **No uploads, no storage.** Everything runs in your browser. Your texts are never sent anywhere and nothing is saved.
- **Honest by design.** It never edits your resume by itself. A skill is added only after you tick "I really have this experience", and every addition is highlighted.

This is a private tool for my own applications. The sample data in the app is fictional.

## Run it

It is plain HTML, CSS and JavaScript, so there is nothing to install.

```
cd resumefit
python3 -m http.server 8801
```

Then open `http://localhost:8801`. You can also open `index.html` directly in a browser.

To see a finished example without typing anything, open `http://localhost:8801/?demo=en` (English job post) or `?demo=de` (German).

## How to use it

1. Paste the job description (the full text, with its headings).
2. Paste your resume as plain text. Keep headings such as Skills and Summary.
3. Click **Analyze match** (or press Ctrl/Cmd + Enter).
4. Read the score and the list of missing skills. Key requirements are shown first.
5. For each missing skill you really have, tick the box. Choose whether it goes into your Skills list or into a Summary sentence you can edit.
6. Copy the updated resume, or download it as a `.txt` file.

## What is in the folder

```
resumefit/
├── index.html          the page
├── styles.css          the design
├── src/
│   ├── dictionary.js   the skills library (English and German spellings)
│   ├── engine.js       the matching engine (pure functions, no browser needed)
│   ├── app.js          connects the page to the engine
│   └── samples.js      fictional demo data
├── tests/
│   ├── run-tests.js    engine tests (run with Node)
│   └── ui-smoke.html   click-through test of the real page
└── docs/how-it-works.md
```

## Tests

```
node tests/run-tests.js
```

Runs 39 checks on the engine: language detection, section handling, English and German matching, scoring, and that only confirmed skills are ever added.

`tests/ui-smoke.html` clicks through the real page (confirm a skill, change its placement, undo, clear) at desktop and phone width. Serve the folder over HTTP and open `/tests/ui-smoke.html?w=1280` or `?w=390`.

## Add or change skills

Open `src/dictionary.js`. Each skill is one line with every spelling in English and German. Copy a line, edit it, save. Nothing else needs to change. The rules for writing aliases are at the top of that file.

## Limits

- Keyword matching is one signal, not a guarantee. Recruiters read resumes too, and fit, level and language matter as much as wording.
- The score compares words. It does not judge the quality of your experience.
- Only skills in the library are scored. Other repeated words in a post are listed separately and are not scored.
- Input is plain text. There is no Word or PDF upload.
- German word forms are matched through a list of spellings and a simple ending rule, so a rare compound word may be missed. Add it to the library if you see one.
