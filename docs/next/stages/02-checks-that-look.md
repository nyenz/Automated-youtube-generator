# Checks that look at the picture

Why: Our old checks tested the form ("is there a beat?"), not the picture. So plates in the air passed with "no error".

Read docs/next/CONTEXT.md first. This chat gives the player eyes. No new prompts for Sonnet in this chat.

WHY: a language model cannot see a hand go through a table. A machine can measure it exactly. Everything that can be measured must be measured here, so Sonnet later only judges story and beauty.

BUILD a function in the player (new file player-src/watch.js, added to the list in mks.py after flow.js) that walks through a film in small steps (0.2 s) at low picture size and returns a list {part, scene, beat, t, kind, what, how_bad}. Reuse checkBodies in player-src/check.js and tools/studio-check/camtest.js. Kinds:
1 FLOATS: the lowest point of a thing is more than 3 cm above what carries it, and it is not on a wall, on the ceiling or in a hand.
2 THROUGH: a body part or a held thing is more than 3 cm inside a thing, a wall or another person. A hand is more than 3 cm inside the other hand.
3 HAND: during a grip the hand is more than 4 cm from the handle; a joint bends the wrong way.
4 HIDDEN: draw the picture once with every thing in its own flat colour and count. Less than 60 % of the main thing is free to see while the camera rests on it.
5 BLOCKED: something that is not the main thing covers more than 35 % of the picture.
6 EMPTY: more than 58 % of the picture is one flat surface, and the beat does not say "empty": true.
7 LOST: the main thing is outside the middle 80 % of the picture, or a head is cut off without reason.
8 CAMERA: turns more than 45 degrees a second, passes through a wall without an opening, never rests at least 1.2 s on a beat, starts more than one new move in 3 s.
9 AGAIN: the same place, size and angle as one of the last three beats.
10 TWO ROOMS ALIKE: neighbour places share wall, floor and light.
These numbers are starting values. Tune them on real pictures, and write down why.

THEN repair by machine what a machine can: put the thing down, move the camera, move a decoration, choose another free place. Report the rest. Never hide a fault.

TEST: write a tiny story for each kind that HAS the fault. The checker must find it. Run it on the two finished scenes in player-src/films/dinner.json and street.json: at most a few false alarms, and look at each one.

DONE WHEN a table shows: kind, test story found yes/no, false alarms on the good films. Time for one minute of film is measured and written down. Merged and live, old projects untouched.
