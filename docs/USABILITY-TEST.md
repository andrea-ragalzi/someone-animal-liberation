# Five-minute usability test

A short, moderated test to run **before further editorial expansion**. No results have been collected yet. Record only what participants actually do and say.

## Participants

- **Main round:** 3–5 adults who are not vegan, recruited outside activist circles. Mix of ages and of the three languages if possible. Each reads in the language they are most comfortable with.
- **Vegan round (optional, separate):** 2–3 people who are already vegan, to test the Defend and companion animal material.
- Tell participants that the site is being tested, not them, that there are no right answers, and that they can stop at any time. Do not record faces or names. Ask permission before taking notes on what they say; keep notes anonymous (P1, P2…).

## Setup

- A phone (preferred) or laptop showing the production build, starting at the homepage in the participant’s language.
- The moderator does not explain the site, does not argue and does not answer ethical questions until the debrief.
- Timebox: about five minutes of reading and tasks, plus a short debrief.

## Script — non-vegan participants

1. **First impression (30 s).** “Look at this page for a moment. What do you think this site is for?” Note whether they say *animals as individuals* or *diet / health / recipes*.
2. **Free reading (2 min).** “Tap wherever you would naturally start and read for two minutes. Think aloud if you can.” Note the entry point (expected: *Understand their lives*), where they slow down, skip or stop, and any point where they feel lectured or confused.
3. **Directed reading (1 min).** Open *Understand* at the chapter *Better treatment is not necessarily freedom*, then *If you were the victim*. Ask them to read at their own pace.
4. **Retell (1–2 min).** Ask open questions, one at a time, without prompting the answer:
   - Why does the site say animals are *someone* rather than *something*?
   - What is the problem with using animals, according to the site?
   - Does better treatment solve that problem? Why or why not?
   - What does *veganism* mean here?
   - Who is supposed to benefit when someone becomes vegan?
   - What is the difference between something being *difficult* and being *justified*?
   - Why does the site say exploitation should end *now* rather than gradually?
   - Does the site think becoming vegan is enough? What else does it ask?
5. **Practical task (30 s).** “Suppose you wanted to eat vegan tomorrow. Where would you go on this site?” Note whether they reach *Act → Start with your next meal* and the B12 section.

## Script — vegan participants

1. Open *Defend*. “Read the part called *Whose comfort are you protecting?*” Then ask: “In your own words, what is the difference between strategic communication and approval-seeking? Did anything here feel unfair?”
2. Open *Your cat is someone*. Ask: “What does the evidence say about dogs compared with cats? What would the site advise someone who wants to change their cat’s food?” Note whether they mention a veterinary professional, complete commercial food and the cat evidence being limited.
3. Ask: “Does the site treat passive veganism as the same as taking part in exploitation?” (Expected: no — it distinguishes them, without calling silence irrelevant.)

## What counts as success

For each retell question, mark **explained in their own words / partly / not at all**. The redesign meets its aim if most non-vegan participants can explain most of the eight points without prompting, and vegan participants can describe the people-pleasing and companion animal conflicts accurately.

Also record:

- Any moment the participant felt judged as a person rather than challenged on a practice.
- Any passage they skipped because it felt long, repetitive or academic.
- Whether anyone thought they had to answer a question or complete something (the site should never give that impression).
- Accessibility problems: text size, contrast, navigation, finding the contents list on a phone.

## After the sessions

Summarise findings in `reports/` with the date, number of participants, language and device for each session. Keep raw observations separate from interpretations. Do not report percentages from fewer than five people as if they were representative.

## Library tasks (one per audience)

Automated walk-throughs in `e2e/cheat-sheet.spec.ts` confirm that each task can be completed. They do not show that it is easy. Run these tasks with real participants and record time, wrong turns and comments.

- **Not vegan yet (Understand):** “Find something short to watch or read that explains why people go vegan.” Expected: the first guided step (a talk, introduction level), with no need to open the catalogue.
- **New vegan (Act):** “Find reliable information about vitamin B12 and planning meals.” Expected: *Nutrition and health* → a dietitian-informed pick. Note whether they notice *Selected by Someone* and the separate link check.
- **Experienced activist (Defend):** “Find a book on the history of the movement.” Expected: full catalogue → Topic *Strategy and movement history* → *Narrow the topic: Movement history*, or the search field. Note whether the filters that appear and disappear are understood.
- **Any participant:** search for a resource in their own language, e.g. “libri sui pesci”. Note whether the *In the library* results on the search page are found and whether English-language results are acceptable.
