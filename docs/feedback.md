# Speaker feedback

[The feedback page](http://dance.cormacleague.com/feedback/) asks people who know a language how DANCE sounds. The vocal tract page and Prosody Studio have a button with the same questions. The answers are crowd-contributed judgments. They guide development, and the people who give them are thanked by name if they wish.

**Status.** A first version, which runs on GitHub issues. The site shows no answers. It shows how many reports came in for a language, and the names of people who want to be thanked.

## What people are asked

| Question | Answers | Why |
| --- | --- | --- |
| What word did you hear? | Free text, or “I could not tell” | Only on the feedback page, where the word stays hidden until the answer. People hear what they expect, so a word that is already on the screen cannot test recognition |
| How natural does it sound? | Five steps, from “Not at all” to “Very” | A number that can be compared between versions |
| What is off? | Vowel, consonant, stress, tone or melody, length or rhythm, something else | Points to the part of the model to look at |
| What would make it better? | Free text, in any language | Suggestions |
| How do you know the language? | Grew up with it, learned it later, study or teach it | The three groups may judge differently |
| Dialect, name | Optional | Dialects differ. The name is only for thanks |

After the answer, the page shows the word beside what the person typed, so that a missing sound stands out. Words come in a random order, and one report can hold several.

## What a report holds

A report is JSON in the format `DANCE-feedback/1`. Besides the answers it names the commit of the site, the voice and its pitch, and for each word an address that brings it back. `blind` is true if the word was hidden. The commit matters because the address opens the newest version, which may have changed. To hear exactly what the person heard, check out that commit.

Nothing is sent from the site itself. The report opens as a GitHub issue, and the person reads it and sends it. An address that would be too long for GitHub opens an empty form, and the person pastes the report.

## From a report to a change

1. Read the issue. Anyone can write one.
2. Decide on each word. Write what came of it as a comment on the issue, or in the pull request that changes the model.
3. Note that it came in: `gh api repos/cormacleague/DANCE/issues/NUMBER | node feedback/add.cjs`. A report sent as text goes in with `node feedback/add.cjs < report.txt`. This saves the date, the language, and the name if the person gave one. What they said is not saved, because everything in this repository is published on the site. Leave out reports by the author of DANCE.
4. Run `node feedback/add.cjs --check` and publish as usual. The page thanks people by name. Where a language has reports, their number replaces the sentence “No language user or expert has judged these words”.

A suggestion is not a measurement. Before one person’s suggestion changes a value that came from a study, look for a second person or a second study.

## Consent

The page and the GitHub form say that reports are public, that they may be counted or quoted in talks and papers about DANCE, and that only people of 18 or older should take part. Whoever asks can have a report or a name taken out. Take it out of `feedback/log.js`, and delete the issue.

This is not an ethics approval. Before you present the judgments as research data, ask the ethics board of your institution, if possible before collecting them.

**Not shown on the site is not private.** An issue in a public repository is always public, and GitHub has no setting to hide one. A private way to report needs a channel outside GitHub issues.

## Limits

- People choose to answer, so they do not stand for all speakers.
- We count reports, not people. One person can send several.
- Everyone who answers needs a GitHub account, or someone to pass the report on. That leaves many people out.
- There are only three to six words in each language, some of them chosen because they sound alike. They are not a balanced test.
- A word is heard alone, in a synthetic voice, on whatever device the person has.
- Once a sound has changed, older judgments describe the old sound. Ask again, if possible someone else.

## Files

| File | What it does |
| --- | --- |
| `feedback/form.js` | The questions, the report, and the check on a report that comes in |
| `feedback/app.js` | The feedback page |
| `feedback/words.js` | Words with their IPA, made by `node feedback/build.cjs` from `gl04/demos.js` |
| `feedback/log.js` | Dates, languages and names, for the count and the thanks |
| `feedback/add.cjs` | Notes a report there |
| `feedback/commit.js` | The commit, filled in when the site is published |
| `.github/ISSUE_TEMPLATE/speaker-feedback.yml` | The form on GitHub |

The feedback button in the bottom corner of every page comes from `nav.js`. On narrow screens it stands under the page.

Checks: `node tests/feedback.cjs` and `python feedback/browser.py`.
