# Understand the story, then scene logic

Why: The voice said "enormous hole the town cannot miss" and we showed three men with small holes. The voice said "you dig" and we showed the boss with a shovel.

Read docs/next/CONTEXT.md first, above all the table of the bunker scenes. This chat makes the first two steps good: UNDERSTAND and SCENE LOGIC. Drafts: U1 and L1 in docs/next/SONNET-PROMPTS.md.

WHY: pictures were chosen from NOUNS (truck, wall, man). The story lives in VERBS and AMOUNTS (do not stop coming, works out by himself, enormous, whole town).

BUILD
1. U1 asks for: the heart (one thing that comes at the start, in the middle and at the end), power, danger, secret, who knows what, what the viewer asks at each point, and research for a true story with a source or the word "guess". For the bunker the heart is the short rule about the beds: it starts the story, returns, and ends it with the child at the door. A test: if the answer is "the bunker", it is too weak and the app asks again.
2. L1 asks for each moment: what exactly happens (verb), how many people really, how big in metres, who does this job in real life, what stands there because of time and place, who reacts and how, and is it now, memory, plan, fear, map or television.
3. The app checks by machine: words of amount and size in the script (enormous, hundred, crowd, town, crew, hall, thousands, every) must have a number of people or metres in the answer. Words of thinking (realises, works out, notices, is horrified) must have a reaction. A leader never does the workers' job unless the script says so. Missing = one short correction prompt, only for those lines.
4. Crowds: the player must be able to show 20 to 60 people cheaply (few body types, simple, not talking, small different movements, no two alike next to each other), and rows of things (110 pieces) in one word: {"crowd": {"who": "workers", "count": 40, "doing": "dig", "area": [...]}} and {"row": {"prop": "truck", "count": 12, "along": [...]}}. Measure the speed before and after.

5. THE LIST OF THINGS (prompt T1), right after scene logic and before the journey. Every thing gets role, real type and year, size, what it does, must-have parts, signs of use. The app checks by machine: a star has at least 10 must-have parts, a helper 5; the type names a kind and a year, not one word; the size is possible; things that somebody uses say where the hand goes. Missing = one short correction prompt for those things only. Nyenz sees the list as simple cards and can add a wish. See "Real things, never fake ones" in HANDOFF.md.

DONE WHEN: a REAL Sonnet answer for the bunker script gives the bed rule as heart, a crew instead of one man for the hole, a full hotel lawn, and a face that changes when Randy understands. If you cannot reach a real Sonnet, say so; do not fake it. Show the answers to Nyenz in a short table.
