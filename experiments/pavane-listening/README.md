# Tongue Twister Bench
**By Cormac League · PAVANE listening sessions · 0.1**

> Tongue Twister Bench, by Cormac League.

PAVANE says the credit once, with /ˈkɔɹ.mək liːɡ/, then goes straight into the sounds. No spoken labels, count-in, or music. The two homepage pronunciations stay in the separate diagnostic set.

## The listening reel

Play the 37 numbered rows of the [66-item score](stimuli.tsv) in order. Aim for about 90 seconds. Keep natural durations even if it runs longer. Leave 350 ms between items and 700 ms between groups. Show a cue sheet with timestamps and IPA on the second pass. First time through, just listen. This is a design for a future recording.

| Cue | What to listen for |
| --- | --- |
| 01 | Can you transcribe the title and credit? Listen for the held vowel in *League*. |
| 02–04 | Can you follow the nasal closure from lips to tongue tip to tongue back? Listen for pops. |
| 05–06 | Can you distinguish /b/ from /ɓ/? |
| 07–09 | Which stop has a puff of air? Which has a separate, abrupt release? |
| 10–12 | Can you tell three click places apart? Do they all sound like the same low thump? |
| 13–14 | Does the hiss change quality between /s/ and /ʃ/? |
| 15–16 | Does the extra closure in 切手 come through without an extra vowel? |
| 17–20 | Spanish, Swahili, isiXhosa, Japanese. Listen for lost consonants and unexpected gaps. |
| 21–24 | Danish *hun/hund* and *bønner/bønder*. Can you hear stød without mistaking it for a dropout? |
| 25 | French nasal vowels in *Romain ranima la jolie maman*. |
| 26–28 | *Maya saw Nina* at slow, ordinary, and fast rates. Which segments go first? |
| 29–32 | Same words. Statement, echo question, emphasis on Maya, emphasis on Nina. Which word sounds corrected? |
| 33–34 | Susana’s mother is from Badalona. Compare the rhythm of English and Spanish. |
| 35 | *Tres tristes tigres.* Can you count three /t/ onsets and hear the taps? |
| 36 | *Rødgrød med fløde.* Listen for rounded vowels, soft d, and stød. |
| 37 | *Ndiqhele ukucheba ixhego inkqayi.* Count four clicks. Can you follow the place changes? |

The finale uses [isiXhosa tongue twister 7](https://www.tongue-twister.net/xh.htm). DANCE predicts aspirated alveolar, dental, and lateral clicks, followed by a prenasalized ejective alveolar click. Treat that transcription as provisional pending speaker review. The [Danish fixtures](../../tests/danish.cjs) provide the isolated controls for the preceding line.

## Two pronunciations, two controls

These are the two forms on [Cormac's homepage](https://www.cormacleague.com/). N3 and N4 are experimental controls only. They should stay off the homepage.

| Cormac | /liɡ/ | /liːɡ/ |
| --- | --- | --- |
| /ˈkɔɹ.mək/ | **N1 · homepage** | N4 |
| /ˈkɔɹ.mæk/ | N3 | **N2 · homepage** |

Compare N1–N3 and N4–N2 for the second vowel. Compare N1–N4 and N3–N2 for duration. Keep the same first word waveform within each row and the same surname within each column for the concatenated version. Ask listeners to judge the two dimensions separately. Measure F1/F2 at the midpoint of the second vowel and the duration of voicing attributable to /i/ between /l/ and the final closure. Save boundaries. Mark ambiguous ones for review. A longer file alone proves nothing.

At 826a2162 the English reader rejects /liːɡ/. Keep O1, N2 and N4 visibly blocked until an explicit duration control is available. A proposed experimental condition extends the /i/ target by 80 ms before synthesis while preserving the transitions and final closure. Report the measured difference. This is a design choice, not a claim about Cormac's speech. Never substitute a different language or stretch a finished recording. Until then a partial preview can start at cue 02. The finished reel requires O1.

## Diagnosis after a change

The language column selects the DANCE planner. VCV rows are synthetic probes. Even when the planner is shared, some contrasts are deliberately outside that language's inventory. IPA strings specify inputs, not verified phonetic output.

| Set | Compare | Evidence to save alongside the audio |
| --- | --- | --- |
| V1–3 | /i a u/ | Mid-vowel F1 and F2, voicing gaps, and pitch stability |
| M1–7 | /m n ŋ ɲ/ and matched oral controls for the first three | Port opening and murmur level relative to adjacent vowels. Inspect short transients at both closure edges. |
| B1–6 | /b ɓ/, /d ɗ/, /ɡ ɠ/ | Closure voicing fraction and oral pressure relative to atmosphere just before release. Check that controls follow distinct plans. |
| E1–7 | Plain, aspirated, ejective | Mark release and first sustained periodicity. Report VOT in ms, burst level relative to the vowel, and pressure before release. |
| C1–5 | Place first, then aspiration and nasality | Align to the front release. Compare peak frequency and spectral centroid separately over −2 to +18 ms, then inspect the rear release and onset of voicing. |
| S1–4 | /s ʃ f t͡ʃ/ | Compare the central 30 ms of frication and check for closure before the affricate. |
| R1–2, J1–2 | Spanish *pero/perro*, Japanese 来て/切手 | Count audible interruptions for the rhotics. Measure closure duration in Japanese. |
| X1–4 | isiXhosa words | Check the release in *iqanda* and *isiXhosa*, both target events in *gqiba*, and the nasal-to-ejective transition in *amkela*. |
| P1–4 | Spanish, Swahili, isiXhosa, Japanese | Transcribe before revealing the prompt. Mark the first place the utterance breaks down. |

For spectra, use the same sample rate and Hann window, subtract the frame mean, and use power weights over 1–12 kHz. Also report the full 0–12 kHz peak so the low click component stays visible. Keep the event timestamp and analysis settings. Compare like contexts across builds. Never turn a single published speaker's value into a universal threshold. Pressure and port measures come from model traces. A plausible trace cannot establish perceptual success.

## Listening log

1. For an informal check, play the reel and note one improvement and one regression by ID. On the first build, note the clearest and hardest contrasts instead.
2. For a focused test, pick one family. Shuffle its individual items three times with a recorded seed, hiding spelling, ID, waveform, and build. Ask for the heard category from the alternatives in that family, with an unsure option. For names collect vowel and duration separately. Save first responses before replay. Use fresh listeners for an unprimed test.
3. For a new build, pair old and new versions of each item in random order. Counterbalance which build goes first across trials. Ask separately which better conveys the target and which sounds more natural. Allow a tie and an unsure response. Include one identical pair as a consistency check. Reveal versions only after logging.
4. Report counts by target and response including unsure, plus missing items and listener language familiarity. Keep blocked rows out of the listening denominator. Separate repeated presentations from independent listeners. A repeatable new confusion, pop, or dropout merits investigation. Keep listening judgments separate from the automated physics tests.

Suggested log columns: session, listener_code, language_familiarity, headphones, seed, trial, item_id, build_A, build_B, heard, length_response, target_choice, naturalness_choice, artifact_time_ms, notes. Keep the key and individual responses private. A developer listening repeatedly is useful for finding bugs. Language-specific claims need independent proficient listeners.

## Phrases and provenance

P1 means “My mom pampers me.” P2 means “a small child.” P3 means “Open the door.” P4 means “a red flower.” Word-level transcriptions follow DANCE's current [reader](../../text/pronounce.js), including its Swahili implosive choices. See [Swahili and isiXhosa fixtures](../../tests/swahili-xhosa.cjs), [Japanese fixtures](../../tests/japanese.cjs), and [pitch limitations](../../docs/pitch.md). Japanese uses the first kana reading without a verified accent pattern. The isiXhosa word forms lack a checked tone melody and may retain isolated-word lengthening. Verify phrase prosody with speakers before treating these as reference readings.

[First session](results.md) · [Renderer handoff](render-brief.md) · [PAVANE model notes](../../docs/pavane.md)
