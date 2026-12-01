# ResumeFit

Match your resume to a job post, honestly. Paste a job description and your resume. ResumeFit finds the skills the job asks for, shows which ones your resume is missing, and helps you add only the ones you can truly claim. It works with English and German job posts, for IT and engineering as well as office, banking, architecture and civil engineering roles.

- **No AI.** The matching is rule-based and you can read every rule.
- **No uploads, no storage.** Everything runs in your browser. Your texts are never sent anywhere and the page saves nothing by itself. The only file it ever creates is the keywords file you choose to save, and that stays on your computer.
- **Honest by design.** It never edits your resume by itself. A skill is added only after you tick "I really have this experience", and every addition is highlighted.
- **Honest about its limits.** Terms the skills library does not know are listed as "not checked" and never scored, and you can add your own keywords.

The sample data in the app is fictional.

## Run it

It is plain HTML, CSS and JavaScript, so there is nothing to install.

```
cd resumefit
python3 -m http.server 8801
```

Then open `http://localhost:8801`. You can also open `index.html` directly in a browser.

To see a finished example without typing anything, open `?demo=en` (English job post) or `?demo=de` (German) after the address. Add `&extra=Kubernetes,Terraform` to try extra keywords.

## How to use it

1. Paste the job description (the full text, with its headings).
2. Paste your resume as plain text. Keep headings such as Skills and Summary.
3. Optional: type skills the job asks for that the library may not know into **Extra keywords for this job**, separated by commas. They count as key requirements.
4. Click **Analyze match** (or press Ctrl/Cmd + Enter).
5. Read the score and the list of missing skills. Key requirements are shown first.
6. Look at **Not checked by the library**. These are acronyms, tool names and repeated phrases the library does not know. They are not in the score. Press **+ Score it** on any that are real skills.
7. For each missing skill you really have, tick the box. Choose whether it goes into your Skills list or into a Summary sentence you can edit.
8. Copy the updated resume, or download it as a `.txt` file.
9. Optional: press **Save file** in **My keywords** to keep the new words you added and the skills you confirmed (see below).

## My keywords: keep what you learn

A web page cannot write to your files by itself, so you keep a small file and hand it back to the page.

- **Save file** downloads `resumefit-my-keywords.json`. It holds two lists: the **new words** you added (such as "ArchiMate"), and the **skills you confirmed** you really have (such as "Churn analysis"). It never contains resume text or job post text.
- **Load file** reads it back next time. Then:
  - your saved words are recognised in every new job post, but only count when that post actually uses them, so a long list never changes a score by itself;
  - skills you confirmed before are tagged "You confirmed this before", and a **Tick my saved skills** button offers to tick them in one go. **Nothing is ever ticked for you.** You read each card, because a skill that is true for one job may not be for another.
- The small **x** on a saved item removes it. **Clear list** empties the list in the page; a file already on your disk is not changed.
- **Copy as library file** turns your saved words into a ready-to-save `dictionary-mine.js`. Replace the contents of `src/dictionary-mine.js` with it and upload the file: from then on the words are part of the library for everyone, no loading needed. Pick the **Area** first, so the words sit in the right group. Words the library already knows are left out.

Only load keywords files that you saved yourself. A file is read as plain data and is never run as code, and it is limited to 500 words and 500 skills.

## What the library covers

About 225 skills, each with English and German spellings:

| Area | Examples |
|---|---|
| Analytics, tools, data, marketing, privacy | GA4, GTM, SQL, Python, A/B testing, GDPR |
| Software development | Java, Spring Boot, React, microservices, code review |
| Cloud & DevOps | Docker, Kubernetes, CI/CD, Terraform, Linux |
| Infrastructure & security | Windows Server, networking, firewalls, ITIL, ISO 27001 |
| Testing & QA, project and people management | unit testing, Selenium, PMP, Scrum, budgets, leadership |
| Office, reception and customer service | correspondence, calendar management, front desk, complaints |
| Banking, finance and accounting | counter service, payments, KYC / AML, bookkeeping, DATEV, payroll |
| Architecture & design | BIM, CAD, HOAI phases, building permits, fire safety |
| Civil engineering & construction | structural analysis, Bauleitung, VOB tendering, surveying |

**Treat the library as a starting point.** The newer packs were written from general knowledge of how these job posts are worded and have not been reviewed by people who work in each profession. Testing on real public job posts found gaps, and some were fixed. More will exist. That is why the "not checked" list and the extra keywords box exist. If you work in one of these fields, please read the matching pack and fix what looks wrong.

## What is in the folder

```
resumefit/
├── index.html               the page
├── styles.css               the design
├── src/
│   ├── dictionary.js        core skills (analytics, data, marketing, privacy, soft skills)
│   ├── dictionary-it.js     IT pack
│   ├── dictionary-office.js office, reception, customer service and soft skills
│   ├── dictionary-finance.js banking, finance and accounting
│   ├── dictionary-building.js architecture and civil engineering
│   ├── dictionary-mine.js   your own words (empty until you paste a generated file into it)
│   ├── engine.js            the matching engine (pure functions, no browser needed)
│   ├── app.js               connects the page to the engine
│   └── samples.js           fictional demo data
├── tests/
│   ├── run-tests.js         engine tests (run with Node)
│   └── ui-smoke.html        click-through test of the real page
└── docs/how-it-works.md
```

## Tests

```
node tests/run-tests.js
```

Runs about 115 checks on the engine: library integrity (no duplicate skills, no word counted twice), language detection, section handling, English and German matching, extra keywords, the "not checked" list, scoring, profession coverage, and three real public job posts. It also checks that only confirmed skills are ever added, that a keywords file holds no resume text, and that a generated library file installs and works.

`tests/ui-smoke.html` clicks through the real page at desktop and phone width: confirm a skill, change its placement, undo, add extra keywords, press "+ Score it", clear, and the whole keywords-file flow (save, clear, load, saved tags, "Tick my saved skills", remove, copy library file, rejected and booby-trapped files). Serve the folder over HTTP and open `/tests/ui-smoke.html?w=1280&demo=en` or `?w=390&demo=de`.

## Add or change skills

Open one of the `src/dictionary*.js` files. Each skill is one line with every spelling in English and German. Copy a line, edit it, save. Nothing else needs to change. The rules for writing aliases are at the top of `dictionary.js`: `~word` also matches inside longer words (German compounds), and `=Word` matches that exact capitalisation only (use it for names that are also ordinary words, like `=React`). After editing, run `node tests/run-tests.js`: it fails if two skills share a word.

To add a new profession, copy a pack file, change the skills, and add one `<script>` line for it in `index.html` and one `require` line in `tests/run-tests.js`. Load it before `engine.js`.

## Limits

- Keyword matching is one signal, not a guarantee. Recruiters read resumes too, and fit, level and language matter as much as wording.
- The score compares words, not quality, and covers only skills the library recognises. If few skills are recognised, the page says so.
- Terms the library does not know are listed but never scored. Capitalised tool names are only detected in English posts, because German nouns are all capitalised.
- German word forms are matched through a list of spellings, a simple ending rule and a rule for shortened compounds ("Team- und Kommunikationsfähigkeit"). A rare compound can still be missed.
- Known gap: "Telefonische und schriftliche Kommunikation" is not matched as telephone handling.
- Input is plain text. There is no Word or PDF upload.
