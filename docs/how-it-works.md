# How ResumeFit works

ResumeFit compares two texts and reports the difference. There is no AI model and no server. Every step is a plain rule, so you can check any result.

## 1. Read the job post

1. **Language.** It counts common English and German words and picks the language that appears more often.
2. **Shortened German compounds.** "Team- und Kommunikationsfähigkeit" is spelled out as "Teamfähigkeit und Kommunikationsfähigkeit" before matching, because German often writes the shared ending only once.
3. **Sections.** A short line such as "Requirements", "Deine Aufgaben" or "Von Vorteil" is treated as a heading. Headings set the weight of the skills below them:

   | Section | Treated as |
   |---|---|
   | Requirements, responsibilities, tasks, "Das bringst du mit", "Deine Aufgaben" | **Key** |
   | Nice to have, preferred, "Von Vorteil", "Wünschenswert" | **Nice to have** |
   | About us, benefits, "Wir bieten", "Über uns", how to apply | **Ignored** |

   A clause such as "German is a plus" counts as nice to have even inside a requirements list. A post with no headings counts every skill as key.
4. **Skills.** The text is searched for every spelling in the skills library. When two spellings overlap, the longest wins, so "Google Analytics 4" is one skill, not three. A skill that appears twice on the same line counts once.
5. **Your own keywords.** Skills you type into "Extra keywords for this job" are always scored as key requirements. If the library already knows one, that skill is marked "added by you". If not, it becomes a custom skill in the "Your keywords" area.
6. **Not checked.** Terms the library does not know are listed, never scored:
   - acronyms and symbol terms, such as TOGAF, VLAN-like abbreviations, C++, F#, Node.js
   - capitalised tool names inside an English sentence, such as "Snowpipe" or "Palo Alto" (neighbouring capitalised words are joined into one name)
   - phrases that repeat in the post (German: capitalised nouns that appear three times or more)

   The post's title line and the "About us" and "Benefits" sections are skipped, and ordinary verbs at the start of a bullet are not listed.

## 2. Compare with the resume

Each skill from the post is looked up in the resume using the same list of spellings. That is why a German post that says **DSGVO** matches an English resume that says **GDPR**: both spellings belong to one skill. For each "not checked" term, the page only reports whether your resume mentions it.

**Score:** key skills count 2 points and nice-to-haves count 1 point. The percentage is the points found on the resume divided by the points asked for.

| Score | Label |
|---|---|
| 80 or more | Strong match |
| 60 to 79 | Good match |
| 40 to 59 | Partial match |
| below 40 | Low match |

**Warnings:** if terms were not checked, or if fewer than six skills were recognised, the page says so next to the score. If no library skill is found at all, there is no score, only guidance to add keywords.

## 3. Add confirmed skills

Nothing is added unless you tick the skill. For each ticked skill you choose where it goes:

- **Skills list.** Added to the end of your Skills section, in the same style as your list (commas, pipes or bullets). If there is no Skills section, a short one is added at the end ("Key skills", or "Kenntnisse" for a German resume).
- **Summary sentence.** A sentence you can edit, added to the end of your Summary paragraph.

The skill is written the way the job post spells it, so the wording matches. Additions are highlighted in green so you can review them, and the score updates as you go.

## Saving what you learn

The page itself keeps nothing. If you want to keep new words and confirmed skills, you save them to a file and load it next time.

- **What is in the file:** a list of new words and a list of confirmed skills (an id and a name each). No resume text, no job post text.
- **Saved words** are checked against each new job post with the same rules as library skills: under "Requirements" they count as key, under "Nice to have" as a bonus, and under "About us" or "Benefits" they are ignored. A word the post does not use adds nothing to the score. A word the library already knows is not counted twice.
- **Saved skills** only change how a card is labelled ("You confirmed this before") and make the **Tick my saved skills** button available. They are never ticked by themselves.
- **A loaded file is data, not code.** It is parsed as JSON, limited to 200 KB and 500 entries per list, stripped of control characters and shown as plain text.
- **Copy as library file** builds a `dictionary-mine.js` from the saved words, one skill per word with the area you chose. After you upload it, the words no longer need a keywords file.

## The library

The library is split into files, one per field, so each can be read and fixed on its own: the core (analytics, data, marketing, privacy, soft skills) and packs for IT, office and customer service, banking and finance, and architecture and civil engineering.

Two matching rules help with ordinary words. `=Word` matches that exact capitalisation only, so "React" the library is found and "react" the verb is not. `~word` also matches inside longer German compounds.

The newer packs were written from general knowledge of how job posts are worded. Testing on real public postings showed gaps, and several were fixed, but not all can be found this way. Someone from each profession should read the matching pack.

## Why it is built this way

- **Honesty.** Adding keywords you do not have can get you an interview you cannot pass. The tool suggests and you decide.
- **Transparency.** A rule-based matcher can be inspected and tested. The tests describe the behaviour in plain checks.
- **Privacy.** Your resume contains personal data. Keeping everything in the browser avoids sending it to any service. The only thing that leaves the page is a file you choose to save, and it holds no resume or job post text.

## Known limits

- It reads words, not meaning. "Built dashboards in Tableau" and "Tableau" match the same way.
- A skill that is not in the library is not scored unless you add it as a keyword.
- Resume headings are recognised from a fixed list of English and German names.
- It does not read PDF or Word files. Paste plain text.
