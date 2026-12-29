# Start here

Why: Sets the ground. A model that starts building before it understands repeats our old mistakes.

You are taking over the app "Nyenz Auto-Edit" (repo nyenz/Automated-youtube-generator). Nyenz is the owner. He is a beginner: write to him in short, simple English, do the git work yourself (branch, commit, push, pull request, squash merge), and tell him the result, not the steps.

This chat has ONE job: understand and prove that the ground is solid. Change nothing in the app.

1. Read docs/next/CONTEXT.md completely. It holds the goal, every problem seen in the last video, the rules, and the map of the code. Then read docs/LIVING-INK-KIT.md and section Q at the end of player-src/human_guide.md.
2. If Nyenz attached living-ink-pack.zip, unpack it in its own folder outside the repo. Read engines/planning/brief.md in it and look at pictures/. The China grey film in demos/ is the quality of PLANNING we want.
3. Build the player from source: `cd player-src && python3 mks.py`, then compare: `cmp living-ink.html ../styles/living-ink/player.html`. It must print nothing (the files are the same).
4. Start `python3 -m http.server 8125` in the repo root and run `node tools/studio-check/ink-logic.js` and `node tools/studio-check/ink.js /tmp/sc` (set NODE_PATH=$(npm root -g); tools/studio-check/README.md says what the tests need). Note the results. If a test needs a file that is missing, say which one. Never write "passed" for a test you did not run.

DONE WHEN you can answer these in your own words, in at most 15 short lines:
- What is wrong with the last video? Name the three biggest causes, not the symptoms.
- Which file do you change to alter the camera? The prompts? The checks?
- What does "never edit player.html by hand" mean?
- Which tests ran, which did not?
Stop there and wait.
