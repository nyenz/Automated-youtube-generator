# The yardstick: the grey bunker film (1 Jan 2027)

Nyenz, about this film: "This should be the lowest minimum level of quality that I expect from this moment on."
It is 86.6 seconds, no cuts, grey, with his voice. Every new film and every automatic film of the app is compared with it.
The app itself does not use this code yet. It lives in `yardstick/` so that it is never lost.

## Why it works (the app must do all of this)
1. **The whole film is planned before anything is drawn.** One list: second, words, what we see happen, where the camera is.
2. **Verbs are shown.** "Hide", "overload", "fine", "dig", "pour": somebody really does it, at the second the word is said.
3. **Amounts are shown.** 535 people are 535 people. "More than a thousand" stands on the floor of the hole.
4. **See, stop, react, act.** He hears the door, looks, freezes, covers the letter, looks at her again. Small details like this are what Nyenz loved most.
5. **An entrance is announced.** Light under the door, the door opens, her shadow falls on it, then she walks in with her face to us. Never let a person pop in from the edge with the back to the camera.
6. **A cause has effects, and they arrive in order.** Bomb falls, flash, air ring, wing breaks, columns, dome, dust reaches the camera, the camera shakes, windows of the city go dark ring by ring.
7. **"What if" is undone.** Time runs backwards and the dome is whole again, so nobody thinks it really happened.
8. **One colour carries the story.** Orange is the secret job: letter, bomb, target, plan, fine.
9. **The camera is one body.** It turns at most about 90 degrees a second, goes round people instead of past them, and never goes through things.

## Pieces that can be used again
| File | Piece | What it does |
|---|---|---|
| world.js | `Doll` | person with hips, knees, elbows; the hands really reach a point |
| world.js | `figure`, `headOf`, `many` | crowds of more than 1,000 people, fast |
| world.js | `tr(t, [[sec, value], ...])` | any value over time, softly |
| blast.js | `breakable(parts)` | any building from parts breaks in the order the shock reaches it, falls, and can run backwards |
| blast.js | `bang(...)` | fireball, rolling cloud, air ring, dust ring on the ground |
| film.js | `CAM` + `SEG` | camera list; `SEG` makes big turns calm or walks round a person |
| film.js | stones, concrete, beams on a cable | things fall with gravity, a stream flows, heavy things hang on something |
| speed.js | camera check | prints every second where the camera turns too fast |
| look.js | picture sheet | many seconds next to each other, for the critic |

## Mistakes that were made, and the cure
| Mistake | Cure |
|---|---|
| The bomb hung in the air, flashed, and the building stood untouched | After every cause ask: what must change because of this, and in which order? |
| The wife appeared in 0.2 seconds, from behind | Announce (sound, light, shadow), then enter in more than one second, face visible |
| He looked to the wrong side when she came | Check every look: does the line of the eyes hit the thing? |
| Camera whips of 300 to 660 degrees a second | Run `speed.js`; above 100 is a fault |
| Camera flew through a truck | Look at every 0.1 second wherever the camera passes near things |
| Stones grew as one flat block | Each stone falls by itself, later stones land on earlier ones |
| Beams floated into place | Heavy things come on a cable |
| Concrete looked like balls | One closed stream with waves that travel along it |
| Empty ground in the picture while flying | Turn past something worth seeing, or lift the eyes to the horizon |

## The colour version (1 Jan 2027), folder `yardstick/colour/`
Waiting for the verdict of Nyenz. Story, camera and timing are exactly the grey film.

| File | What it does |
|---|---|
| cast.js | takes people out of the Living Ink workshop (shape, bones, clothes, face) into `people.json` (34 MB, not stored here; run it again) |
| person.js | such a person obeys film orders: hands reach a point, feet stay where they stand, eyes blink and look, face feels |
| palettes.js | one palette per kind of thing. The hue moves from violet shade to gold light, never only darker |
| look3d.js | paint marks on every surface, fading out when too far to see |
| post.js | pen lines, hatching in the shade, violet contact shadows, focus on the person the story is about, glow, mood per place, ink <-> colour |
| sound.py | 60 sounds from the same timeline, trucks as loud as they are near, quieter where the voice speaks |

Ink has a meaning: the film starts as a drawing with only the secret letter in colour; the explosion burns the world into a drawing because it is only a fear; when time runs back, colour returns.

| Mistake | Cure |
|---|---|
| Faces were torn by millimetres | bone weights must add up to exactly 1 |
| People and hats stood in the wrong place | bones in the person's own space, never in world space |
| The main person was blurred | focus list with seconds and persons, not the camera's aim |
| Dust turned machines into ghosts | dust at most a quarter as strong as the thing behind it |
| His hands hung in front of the desk | check if the arm is long enough to reach; move the chair |
| Sounds were 12 dB too quiet | measure voice and effects every 4 seconds; details 14 to 20 dB under the voice, big events 2 to 6 dB under |

## Still open
The verdict on colour and sound, shorts, and then the pieces go into the app.
