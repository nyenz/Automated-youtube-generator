# Repair the known bugs

Why: Small, certain repairs first. They give quick proof that you can change the player and the app without breaking either.

Read docs/next/CONTEXT.md first. This chat repairs three bugs and nothing else.

BUG 1: THINGS FLOAT (food at 2:10 and 4:00, a sheet of paper at 2:18 of the bunker video)
Where: player-src/story.js, the line that starts with `sc.things = extras(` and the comment "a small thing at the spot of a table lies ON the table".
Very likely cause: a model builds its own thing with the parts ALREADY at table height (y = 0.75). The code then lifts the whole thing to the top of the table again: `o.at[1] = T_[3] - Math.min(0, b0[2] - o.at[1]) + 0.002`. The Math.min(0, ...) ignores empty space UNDER the parts, so the thing ends about 1.5 m high.
Second suspect: `d.flat && !sky ? 1.25` hangs every flat thing at 1.25 m, also when it should lie on a table.
Do: first write a small story that shows the fault (own plate with parts at y 0.75, placed on a table; own sheet of paper over a desk). See it float. Repair. A thing's LOWEST point must touch what is under it. Hanging is only for things on a wall.

BUG 2: THE DOWNLOAD KEEPS OLD SOUND
Where: studio/app.js, function videoKey. It decides if the kept video is still "Ready". It deletes 'design' from the sound settings before comparing: `['design', 'twinFrom'].forEach(... delete Sx[k])`. But the movement sounds (design.foley: steps, cloth, doors) and the designed sounds live in there. So: he switches them off, the app still says "Ready" and hands out the OLD file with the old sound.
Do: everything in design that can be HEARD must count in the key (foley on/off, levels, chosen takes). Notes, prompts and copied marks must not count, or every click would make the video "old". Then test with a real export of a few seconds: with music, effects and movement sounds; with each one off; with all off (voice only); before any sound was ever added. Listen by measuring the loudness of the file, do not guess.

BUG 3: A LAMP TURNS INTO A GHOST (0:03) when the camera passes close to it
Cause not known. Find it: render 0:02 to 0:05 of a scene with a desk lamp between camera and face, ten pictures a second, and look. It may be the blur of a thing very near the camera. Rule: nothing in the picture turns see-through. Either it is out of the way (the camera goes around it) or it is a solid, soft, dark shape at the edge.

DONE WHEN: the three before/after pictures or numbers exist, all studio checks that ran before still pass, player-src builds, the new player is copied to styles/living-ink/player.html, the version is raised in index.html AND sw.js, and it is merged and live. Old videos must look the same except for the repaired fault.
