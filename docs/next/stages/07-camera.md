# The camera moves like a hand, not a robot

Why: In the first 14 seconds the camera made about six moves and never rested.

Read docs/next/CONTEXT.md first. This chat works only in player-src/flow.js (and cine.js for blur).

WHY: flowPlan already tries up to 18 places for each beat and takes the best chain. That is good. Missing: rest, reason, better angles, and one shared clock for camera, focus, haze and light.

BUILD
1. REST: arrive 0.1 to 0.3 s before the word, then stay with only a very slow drift. At least 40 % of every beat of 3 s or more is rest. Soft start, soft end: speed never jumps, also not where two moves meet. No beat needs a move; "stay" is a good choice.
2. FEWER MOVES: price every move. Two neighbour beats that both fit into one good picture get ONE picture, and the attention is led by light, focus or action instead.
3. ANGLES WITH A MEANING (use the table in CONTEXT.md): low = power, high = small or lost, over the shoulder = we go with him, eyes = only he sees it, something near at the edge = hidden or dangerous, wide with much empty space = alone. Neighbour beats differ in at least two of size, height, side.
4. DEPTH: when it helps, something dark and soft near the camera at the edge (door frame, shoulder, leaves, truck). Never over the main thing, never more than 25 % of the picture.
5. ONE CLOCK: while the camera travels, blur and haze are low so we see where we go. When it lands, the main thing is crisp and the rest falls back. The focus travels in the last part of the way. Wide pictures are sharp everywhere. Haze is for distance outside, not for rooms.
6. WALLS AND THINGS: the path is tested against real walls and boxes in steps of 5 cm, not only at the ends.

TEST with camtest.js, playtest.js, and a new number: moves per minute, share of rest, biggest change of speed. Compare before and after on the same three stories.

DONE WHEN: the opening has at most three moves in 14 s and every one has a reason in the plan; a clip of 20 s is sent to Nyenz; old films with "shots" are unchanged.
