# How ResumeFit works

ResumeFit compares two texts and reports the difference. There is no AI model and no server. Every step is a plain rule, so you can check any result.

## 1. Read the job post

1. **Language.** It counts common English and German words and picks the language that appears more often.
2. **Sections.** A short line such as "Requirements", "Deine Aufgaben" or "Von Vorteil" is treated as a heading. Headings set the weight of the skills below them:

   | Section | Treated as |
   |---|---|
   | Requirements, responsibilities, tasks, "Das bringst du mit", "Deine Aufgaben" | **Key** |
   | Nice to have, preferred, "Von Vorteil", "Wünschenswert" | **Nice to have** |
   | About us, benefits, "Wir bieten", "Über uns", how to apply | **Ignored** |

   A clause such as "German is a plus" counts as nice to have even inside a requirements list. A post with no headings counts every skill as key.
3. **Skills.** The text is searched for every spelling in the skills library. When two spellings overlap, the longest wins, so "Google Analytics 4" is one skill, not three. A skill that appears twice on the same line counts once.
4. **Other terms.** Words and word pairs that repeat but are not in the library are listed separately. They are not scored.

## 2. Compare with the resume

Each skill from the post is looked up in the resume using the same list of spellings. That is why a German post that says **DSGVO** matches an English resume that says **GDPR**: both spellings belong to one skill.

**Score:** key skills count 2 points and nice-to-haves count 1 point. The percentage is the points found on the resume divided by the points asked for.

| Score | Label |
|---|---|
| 80 or more | Strong match |
| 60 to 79 | Good match |
| 40 to 59 | Partial match |
| below 40 | Low match |

## 3. Add confirmed skills

Nothing is added unless you tick the skill. For each ticked skill you choose where it goes:

- **Skills list.** Added to the end of your Skills section, in the same style as your list (commas, pipes or bullets). If there is no Skills section, a short one is added at the end ("Key skills", or "Kenntnisse" for a German resume).
- **Summary sentence.** A sentence you can edit, added to the end of your Summary paragraph.

The skill is written the way the job post spells it, so the wording matches. Additions are highlighted in green so you can review them, and the score updates as you go.

## Why it is built this way

- **Honesty.** Adding keywords you do not have can get you an interview you cannot pass. The tool suggests and you decide.
- **Transparency.** A rule-based matcher can be inspected and tested. The 39 engine tests describe the behaviour in plain checks.
- **Privacy.** Your resume contains personal data. Keeping everything in the browser avoids sending it to any service.

## Known limits

- It reads words, not meaning. "Built dashboards in Tableau" and "Tableau" match the same way.
- A skill that is not in the library is not scored.
- Resume headings are recognised from a fixed list of English and German names.
- It does not read PDF or Word files. Paste plain text.
