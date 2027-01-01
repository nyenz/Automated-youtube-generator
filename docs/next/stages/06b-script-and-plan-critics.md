# Critics for the script and the plan

Why: A weak sentence gives a weak picture. Until now nothing judged if the script can be SEEN, and nothing judged the plan before it was built.

Read docs/next/CONTEXT.md first, above all section 6b (how every critic works). Drafts: K1 and J2 in docs/next/SONNET-PROMPTS.md. This chat adds two critics that work on words only, so they are cheap.

A) SCRIPT CRITIC (K1), on the Script page, BEFORE the voice is recorded
The page already checks length, slow parts and shape, and can repair single lines (W.check, W.pace, W.fixPrompt, W.applyFix in studio/scriptw.js). Extend that, do not build a second one.
1. K1 judges each part: can I SEE it, does it open or answer a question, is it new, is it true, does it sound spoken?
2. It returns only changed lines, old beside new, with the reason. He accepts or refuses each with one press. His own sentences are never changed silently.
3. Voice already recorded? Then the script is LOCKED. The page says so, and the notes go to the plan instead: "this sentence is hard to see, use a map or one strong example".
4. Long and short are judged apart. Each needs its own first line and its own end.

B) PLAN CRITIC (J2), after Journey, BEFORE staging
5. Every moment gets five marks from 0 to 2: clear without words, something happens, new, right amount and size, joins to the moment before. The app adds them up and draws one line of the whole film: green, yellow, red.
6. The app first refuses by machine: no "new", no "why", the same place, size and main thing twice in a row, a word of amount without people or metres, the heart missing at the end.
7. J2 repairs only the red and yellow moments. For each it writes THREE different ideas (real scene, map or count or cut-open, one small detail), picks one and says why. The first idea is often the generic one.
8. A repaired moment is marked again. Go on while it gets better (section 6b, rule 7). What stays red is shown to Nyenz in plain words. Never hide it.

DONE WHEN: on the bunker script the plan critic finds at least 8 of the scenes in the table of CONTEXT.md if you feed it the OLD plan (the one with three men and small holes), without having seen that table. Test with a real Sonnet and write the number down. An old project with a recorded voice keeps its script letter for letter.
