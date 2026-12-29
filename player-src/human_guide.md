# Living Ink Human Guide: build a person, dress him, make him live

version 7, 23 December 2026. New: section F, THE FILM (a whole story from a filled-in form), faces that stay clean from far away, a hand with fifteen joints, a real wave, gestures. Version 5: the HARSH CRITIC (three machines that find faults for you), faces held to measured tables for every age, real ageing, a new neck and shoulder line, cloth that skin can not come through, arms that can not go through the body, eyelids and head that act, and a better photo match.
It replaces section 6 (People) of the Living Ink Guide. Written for any AI model and any person. This text also lives inside `human-engine.html`, the working example.

## 0. How to use this guide
1. Find your job in the table below. It tells you where to START. Do not do steps you do not need.
2. Do the steps in order. Every step has a **GATE**. Do not go on until the gate is passed.
3. When something looks wrong, go to the **pattern book** (section 10). Find what you SEE, read the cause, do the fix. Do not invent a new fix first.
4. At the end run the one test (section 9). It says PASS or FAIL, and why.

| Job | Start at | End at |
|---|---|---|
| **A person (almost always this one)** | section E: write a recipe | gate E |
| One particular face | section E, "A particular face" | gate E |
| A new kind of body or clothing the engine does not have | step 1 | step 9, then gate E |
| A new movement for a person we have | step 3 | step 9 |
| A small scene with movements we have | step 7 | step 9 |
| **A whole film with several people** | section F | gate F |
| "It looks wrong" | section 10, then the step it names | step 9 |

### The rules above all others
1. **Measure, do not guess.** A number from a real body beats the eye.
2. **Fix the cause, never one picture.** A fix must live in the code that makes ALL pictures.
3. **Work from big to small.** Weight, legs, back, shoulders, neck, hands, face, micro movements. A small thing can not be judged while a big thing is wrong.
4. **Simple shapes first, the man last.**
5. **Look from every side.** Eight directions round him, and from above. A fault that hides from the front shows from the back.
6. **Every rule fades in and out.** A rule that switches on makes a jump.
7. **Cheapest check first.** Numbers (2 seconds), then the dummy (1 second a sheet), then the man (minutes), then the video.
8. **Every step well optimised, highest quality kept.**
9. **Never build a second person. Move the first one.** All people share one careful model and one set of movements. A repair for one repairs all.
10. **A woman is not a small man, a child is not a small adult.** Each comes from its own measurements: body, skull, face and walk.
11. **Nothing hangs dead.** Hem, sleeves, trouser legs, skirt and long hair always follow late, swing past and settle. It is subtle. It is never left out.
12. **A face is never empty.** It has a feeling, and it may hide another one for a third of a second.
13. **Be the harsh critic before anyone else is.** Look for faults, do not look for praise. Measure first, then look, then repair the cause, then measure AGAIN.
14. **What can not be seen is not drawn.** Skin deep under cloth is left out. What is not there can not poke through.
15. **The average must be right before the individual.** First a true face for this age and sex, then sliders or a photo on top.

## E. The human engine
```js
figure({ sex: 'female', age: 60, weight: 0.8, height: 1.62, hair: 'bun', hairColour: 'grey', skin: 'brown', outfit: 'dress', top: 'plum', bottom: 'plum', glasses: true, face: { noseWidth: 1 } })
```
That line IS the person. Store the line, not a model. The page's **Copy person** button gives it.

| Word | Values | What it does |
|---|---|---|
| `sex` | 'male', 'female' | own bones, own fat, own skull, own walk |
| `age` | 3 to 90 | child, teen, adult, old. Lines in the face and thinner lips come by themselves |
| `weight` | -1.25 very slim, 0 average, 1 full, 2.2 very heavy | belly first, then hips, chest, chin and cheeks |
| `muscle` | -1 soft, 0, 1 strong | shoulders, arms, chest, legs |
| `height` | metres. Leave it out for the natural height | the head grows less than the body |
| `roots` | `{ african: 0..1, asian: 0..1 }` | measured average differences, mix freely |
| `skin`, `hairColour`, `eyes`, `top`, `bottom`, `shoes` | a name from the Look tab, or '#rrggbb' | |
| `hair` | crop, buzz, curly, afro, bob, long, ponytail, bun, receding, bald | |
| `beard`, `glasses`, `stubble`, `lipstick`, `lines` | beard or moustache; true; 0 to 1 | |
| `outfit` | jacket, tshirt, dress, jacketskirt | |
| `face` | 32 sliders, -2.5 to 2.5, 0 is average | the Face tab lists them |
| `points` | one of 48 face points, moved in millimetres [out, up, forward] | the last bit of likeness |

### How it works
1. One man was built carefully (sections 2 to 4). His skin points are never built again.
2. 72 measured bodies (MakeHuman, free CC0: 2 sexes x 4 ages x 3 weights x 3 muscle levels) were turned into 352 numbers each: how wide at every height and angle, how long every bone, where 48 points of the face lie. All of it is 95 KB.
3. A recipe mixes the nearest bodies. Then every skin point and pen line of the first man is moved to the new numbers. This takes about 40 ms, once. After that a new person costs exactly what the first one did.
4. The same recordings fit every body: the pelvis, the ground contact of each shoe, the balance, the space for the belly, the chair, the box and the cup all follow the sizes.

### Man and woman: what is different, with numbers
Averages of 4,082 men and 1,986 women (ANSUR II survey, public). Hers divided by his:

| Height | Shoulder bones | Hip bones | Hip width | Waist width | Neck round | Hand | Foot | Cheekbone width | Face height |
|---|---|---|---|---|---|---|---|---|---|
| 0.93 | 0.88 | 0.99 | 1.02 | 0.92 | 0.83 | 0.94 | 0.91 | 0.94 | 0.92 |

- **Read it like this:** her hips are as wide as his on a smaller body, her shoulders and above all her neck are smaller. Hands and feet follow the height.
- **Skull and face, hers:** smooth brow without a ridge, softer and narrower jaw, narrow chin, smaller nose, eyes that look bigger, no Adam's apple. **His:** brow ridge, square jaw, wide neck, beard shadow.
- **Walk, hers:** the pelvis tips more from side to side while chest and head stay steadier, feet a little closer. Studies agree on the pelvis; many other "differences" are only size and speed, so do not exaggerate.
- **Test for it:** same shirt, no hair, no make-up. If you can not tell who is the woman, the body is wrong. Never hide it with long hair.
- **Child:** big head, big eyes low in the face, small nose and jaw, no brow, no waist, no Adam's apple. **Old:** longer ears and nose, thinner lips, smaller cheeks, lines.

### A particular face
1. Set sex, age and weight first. They give the starting face.
2. Photo tab: a clear front photo, face straight to the camera, mouth closed. Tap five places. The engine puts 31 dots where an average face would have them.
3. Drag only the dots that are wrong. Most important: brows, eye corners, sides of the nose, mouth corners, jaw, chin.
4. A side photo is optional, but only it can show how far nose, brow and chin stick out.
5. The maths finds the sliders AND the angle of the photo together (5 ms), then moves what is left point by point. Three things made it good: a dot on an OUTLINE tells the width there, not the exact height; near things look bigger (camera at about 1.4 m); cheeks nobody marked follow the outline beside them.
6. Finish by hand: hair, beard, glasses, colours. **People recognise hair and brows first**, so choose those with care.
- Tested with 30 invented faces and shaky dots: 5.5 mm away before, 1.35 mm after. Depth: 3.4 mm before, 3.1 with only a front photo (hardly better), 1.3 with both. **Always ask for a side photo.**
- Tested with two people from a DIFFERENT face model, dots placed by eye: the man is clearly the same man; the woman has her nose, lips and jaw line, but her round face came out slimmer. Finish with the slider Full cheeks. Not yet tested on a camera photo.
- The photo stays on the computer. Make faces of people who agreed, or of people from history, and never present the drawing as a real recording.
- **Neighbours may not pass each other:** whatever is asked, two close points keep their order, so a lip can not fold. This is in the code (`orderly`).

### Micro expressions
A feeling that slips out and is caught again: about 1/3 of a second (research: most lie between 1/25 and 1/2), weak, mostly round the eyes, one side first.
```js
feel: 'happy'                      // what he shows. Or a mix: { sad: 0.6, angry: 0.3 }
hides: 'fear'                      // what he hides: a flash now and then, never at a fixed distance
flash: [['contempt', 4.2, 0.3, 0.5]]     // one flash at 4.2 s, 0.3 s long, half strength: for the moment that matters
```
Feelings: happy, laugh, sad, angry, fear, surprise, disgust, contempt, think, doubt, proud, tired. They are built from 13 muscles (inner brow, outer brow, brow down, cheek, smile, corners down, upper lip, nose, stretch, pucker, press, squint, jaw).
- One hidden feeling per scene. More looks like twitching.
- Place a `flash` just before or after the important word, never during it.

### Cloth and hair
Seven things swing: hem, two sleeves, two trouser legs, long hair, skirt. Each is a weight on a spring, pulled by the last 0.6 seconds of the movement, so any picture can still be drawn again exactly.

| | Swings per second | Largest swing |
|---|---|---|
| hem | 2.1 | 2 cm |
| sleeves | 3.0 | 1 cm |
| trouser legs | 2.4 | 1.6 cm |
| skirt | 1.3 | 5.5 cm |
| long hair | 1.5 | 4.5 cm |

- Heavier or longer = slower and wider. Folds open where a joint bends.
- **Smooth the pull before the spring.** Recordings tremble a little; a spring makes trembling bigger.
- A skirt follows the thighs almost completely (0.97) with a soft change from left to right, or the knees cut through it.
- This is swing, not real cloth physics: it does not know about wind, or about cloth lying on a chair.

### Efficiency, in this order
1. Recipes, not models. 2. Sliders move points (30 to 40 ms); only clothes and hair swap parts (90 to 130 ms). 3. In a group, use `far: 1.5` or more for people who are small in the picture. 4. The same person twice is one line used twice. 5. Eight people posed: 1.2 ms. Drawing them is what costs.

### C. The harsh critic (run it after every change)
| Critic | Command | It answers | Good | Before the repair |
|---|---|---|---|---|
| Cloth | `node poke.js out.png '{recipe}'` | is skin seen where cloth should be? Hidden skin is painted magenta, 37 movements, 8 sides and above | under 1 pixel (person 200 px tall): now 0 to 0.06 skin, 0.1 to 0.35 trousers. A dress shows 2 to 3: mostly a knee honestly under a lifted hem | trousers 6.8 |
| In one piece | `node whole.js '{recipe}'` | does every sleeve, trouser leg and collar still lie round its skin? | `in one piece` | sleeves 75 mm off the arm |
| Hands | `node touch.js '{recipe}'` | how deep do hands and forearms sink into body, skirt or head? | under 5 mm on average | man 9, dress 29, heavy man 51 mm |
| Movement | `node dump.js`, `python3 check.py` | weight, jumps, neck, floor, sliding | all PASS | |
| Face numbers | `node facenum.js` | every face measure in millimetres, 5 ages, both sexes | within 3 mm of the table below | man's head 13 mm too long, woman's nose 5 mm too narrow |
| Neck | `node slice.js` | wanted and real neck size | within 2 cm | man 46, wanted 39 |
| Photo match | `node face_fit.js` | 30 known faces, found again from shaky dots | under 2 mm | |
| Eyes (yours) | `line.js` sheets | bald, same shirt, front, side, back, all ages, all feelings | you can not find a fault in one minute | |

How to criticise well:
1. **Take away the disguise.** Bald, same shirt, no make-up. Hair and clothes hide bad bodies.
2. **Put them side by side:** man and woman, 4 to 85 years, calm to angry. A fault shows by comparison.
3. **Ask "why", three times.** "Lump under the chin" -> skin folds -> two points passed each other -> the library's old-age head moves the neck. Repair the last answer.
4. **A test can be wrong too.** The first cloth critic accused arms that only hung beside the shirt. If a number surprises you, look at the picture before you repair anything.
5. **Two rounds.** The second round finds what the first repair broke.
6. **Always look at the WHOLE person too.** True story: the hem repair gave the shirt a new type name, two old rules knew only the old name, and the sleeves came off the arms. Every number was still green, and every picture was a close-up of the head. One full picture showed it at once. Now `whole.js` tests it.

### Faces by the numbers
Farkas 1994, average millimetres (his / hers). The engine holds every average face to this table (`STD`, `averageFace`).

| Age | Cheekbones | Outer eyes | Inner eyes | Nose width | Mouth width | Nasion to mouth | Nasion to under nose | Nasion to chin | Neck round (cm) |
|---|---|---|---|---|---|---|---|---|---|
| 4 | 110 / 107 | 77 / 75 | 30 / 29 | 28 / 28 | 39 / 38 | 59 / 56 | 40 / 38 | 96 / 93 | 25 / 24 |
| 8 | 121 / 117 | 82 / 79 | 31 / 31 | 30 / 29 | 45 / 43 | 62 / 60 | 42 / 42 | 102 / 98 | 27 / 26 |
| 12 | 126 / 124 | 86 / 84 | 32 / 32 | 32 / 31 | 48 / 47 | 67 / 66 | 48 / 47 | 108 / 108 | 30 / 29 |
| 18 | 137 / 130 | 89 / 87 | 33 / 32 | 35 / 31 | 53 / 50 | 74 / 68 | 53 / 49 | 121 / 112 | 37 / 32 |

- **A child is a different design, not a small adult:** the skull is nearly full size, the face below it is short. Round cheeks, short turned-up nose, flat nose bridge, small chin, no brow ridge, soft throat.
- **Boy and girl:** almost the same until about 12. Then his nose, brow, jaw, chin and neck grow on; hers stop earlier.
- **Neck sizes for children** are typical values from school surveys, not one exact table.

### Growing old, by the numbers
From about 25 to 75 (Skomina 2020, 180 people; his / hers):

| Part | Change |
|---|---|
| Red of the upper lip | 8.9 to 5.3 / 8.2 to 5.2 mm: a third gone. **The strongest sign of age** |
| Red of the lower lip | 9.1 to 6.4 / 9.5 to 6.2 |
| Nose | 3.6 / 2.6 mm longer, 4.4 / 3.5 wider |
| Between the eyes | 4.6 / 2.7 wider; each eye opening 1 to 2 mm shorter |
| Face below | 10 / 6 mm wider: jowls |
| Profile | the middle of the face sinks back, the chin comes forward |

Also added from reviews of ageing: temples and cheeks go hollow, outer brows and lids sink, ears get longer, lines at forehead, eyes, nose and mouth, the back bends a little and the neck lifts the face again.
**Do not** use the library's old heads: they fold the neck over itself. Age the 30-year face by these numbers.

### Neck, head and shoulders: how it must be built
1. In front the neck is nearly a TUBE. The shoulder slope belongs to a muscle BEHIND it. If the whole neck gets wider downwards, it looks like a bell.
2. The slope starts about 16 cm below the eyes, falls to the shoulder point, and the shoulder cap is no higher than the line of the slope.
3. Under every open shirt there is a real upper chest, 1 cm below the cloth: collarbones, slope, top of the ribs. No gap can open.
4. The shirt lies 4.5 mm above the neck skin near its edge, then one clean cut: high at the back, low in front.
5. Going down: chin, under the chin, throat, neck. This order may never change, or the skin folds.
6. If a face gets longer, the head goes UP by the same amount. The neck keeps its length.

### Cloth over skin: four layers of safety
1. **Not drawn:** skin deeper than 2.4 cm inside an edge (9 cm for a skirt) is left out (`hide`).
2. **Tucked in:** the rest of the hidden skin goes 5.5 mm inwards.
3. **Moves together:** a shirt hem below the waist uses the movement of the trousers under it.
4. **Arms stay out:** every person carries rings of his own outline, clothes included, at 26 heights and 32 directions, also round the head. Elbow, forearm, wrist, palm and finger tips are held outside them, softly (`armsClear`).

### Feelings: the whole head acts
Built on the muscle code used in research (FACS).

| Feeling | What moves | Head and eyes |
|---|---|---|
| Happy | cheeks up, mouth corners up. Cheeks make it real | slight tilt |
| Laugh | the same, jaw open, eyes narrow | head back |
| Sad | INNER brows up, corners down, chin up | head down, eyes down |
| Angry | brows down and together, stare, tight lips | head down, eyes up |
| Fear | brows up AND together, eyes wide, mouth pulled sideways | head back |
| Surprise | brows up, eyes wide, jaw drops | almost none |
| Disgust | nose wrinkled, upper lip up, eyes narrow | turns away |
| Contempt | ONE mouth corner | chin up, looks down |
| Thinking | small mouth, brows a little down | eyes up and aside |
| Doubt | ONE brow up, tight mouth | tilt |
| Proud | closed smile, lids a little low | chin up |
| Tired | lids half down, corners down | head sinks |

- **Fear and surprise look alike.** The difference: in fear the brows are also pulled together and the mouth goes sideways.
- At rest the lid must cover a little of the eye. Only then can it rise in fear and sink in tiredness.

### GATE E
- [ ] The critics above: cloth, hands, movement, face numbers?
- [ ] Bald, same shirt: still clearly this sex and age?
- [ ] Front, side, back, and close up?
- [ ] Walk, sit, squat, carry, drink: nothing cuts through?
- [ ] `python3 check.py` on this body: PASS, or the small rest written down?
- [ ] Dress or long hair: standing still, it must be calm?
- [ ] One feeling shown, at most one hidden?

## F. The film: from a story to moving pictures
A film is a **form** (JSON), not code. `living-ink.html` plays it. Files: `story.js` (player), `check.js` (critics), `props2.js` (30 things, 8 places), `films/street.json` (example "The letter"). Build: `python3 mks.py`.

### The order of work
1. **Story:** one line for each scene: what must the viewer feel?
2. **Cast:** few people, different in age, body, hair and one clothes colour.
3. **Search before you build:** person types, things, places, recipes. Reuse and vary. Build only what is missing.
4. **Places:** put people and things on free spots, 0.8 m apart.
5. **Shots:** one every 3 to 5 seconds. Two shots in a row differ by two sizes or by the angle.
6. **Movement and feelings:** everybody does something; the listener reacts too.
7. **Critics**, repair, critics again. Then stills of every shot. Then the video.

### Sizes of the picture
| Word | You see | Use it for |
|---|---|---|
| far, wide | the place, small people | where are we |
| full | one whole person | walking, arriving |
| waist, bust | gestures, talking | most of the film |
| face, eyes | the feeling | hidden feelings, the turn of the story |

### Rules the player follows by itself
- The camera stays inside the place. When a wall is in the way it comes closer and opens the lens.
- A face looks into free space: the person sits a little to the other side.
- Focus goes to the person of the shot. Closer pictures have a softer background.
- The sun's shadows are made anew for every shot, small and sharp for faces, wide for streets.
- Colour starts at the person the shot is about and spreads like wet paint (`"ink": "grow"`).
- Everything is worked out from the time `t`. Any picture can be drawn alone.

### Far away (the pen rule)
A pen line may never be wider in the world than a real pen would make it: 1.7 mm on a face, 2.4 mm on an eyelid, 3.2 mm on cloth, 4.5 mm round a person. When that is less than one pixel, the line stays one pixel wide and becomes see-through. So lines melt together softly. Wrinkles fade out first, eyes become dark marks, never white dots.

### Hands
- Every finger has its own three joints, the thumb two. A loose hand curls more towards the little finger; an open hand fans out.
- A hand never changes all at once: knuckles first, then the ends; the little finger leads, the thumb lands last.
- Neighbour fingers move a little together. Fingers stay behind a moving hand.
- **Wave:** forearm from the elbow, the wrist 0.085 s later, fingers 0.12 s later. Small at first, widest at the second swing, dying away.
- Shapes: rest, soft, flat, open, fist, point, hold, pinch, two, thumb, okay. Gestures: wave, point, thumbsup, stop, two, okay, chin, heart, mouth, sip, call, shrug, nod, shake.
- Ideas for springs, lag and the two-stage fist were studied in the public "Procedural Arm Rig" page (apekshik). It has no licence, so no code was copied.

### Gate F
| Critic | Command | Good |
|---|---|---|
| Form and pictures | `node rev/film.js living-ink.html out.jpg 640 360 4 shots` | no FIX line |
| Jumps and sliding | `node rev/jumps.js living-ink.html` | ok for everybody (a wild dance may jump) |
| Far faces | `node rev/far.js out.png stand happy` | a face, never a scribble, from 77 to 13 pixels |
| Hands | `node rev/hands.js out.jpg` | every shape clear from three sides |
| Your eyes | stills of every shot | you can not find a fault in one minute |

## 1. The flow
```
        1 RULER      real body, measured
        2 BODY       shapes to the ruler, bones, skin
              |  gate: outline within 1 cm, face 3 mm
        3 RECORDING  a real person doing it
        4 DUMMY      simple shapes, same joints
        5 REVIEW 1 -> fix causes -> REVIEW 2
              |  gate: the test says PASS on the dummy
        6 MAN        same joints, now with skin and cloth
              |  gate: 8 sides + top, close-up of head, neck, chest
        7 ACT        face, eyes, hands, things he holds
        8 MICRO      the small things that never stop
        9 TEST       one command. FAIL -> section 10 -> back to the step it names
```

| Step | Do | Gate: go on only if |
|---|---|---|
| 1 Ruler | load the measured body for this age, sex, build (section 2) | you have the table of slices |
| 2 Body | change shapes until the outline lies on the ruler (sections 2, 3) | body within 1 cm, face within 3 mm, front AND side |
| 3 Recording | search the library, draw stick figures, take the best 2 to 8 seconds (section 5) | the action reads without words |
| 4 Dummy | convert, put it on the simple shapes (section 6) | no error, 60 pictures a second |
| 5 Review twice | front, side, back, top, and the numbers. Fix causes. Do it all again | the test says PASS |
| 6 Man | put the skin on. Close-ups of the hardest moment of every movement (section 4 and 6) | no gap, no skin through cloth, neck visible |
| 7 Act | face, eyes, hands over time (sections 7 and 8) | the feeling reads with the sound off |
| 8 Micro | already automatic; set `talk`, `shake`, `tremble`, `breath` (section 7) | nothing is ever frozen, nothing is noticed |
| 9 Test | `node dump.js`, then `python3 check.py dump.json` | every movement PASS |

**How to ask for work**
> MODE: BODY / MOVE / ACT / CHECK. Follow the Living Ink Human Guide, section 1. Make: [what]. Give me the gate result of every step, then the file.

## 2. The ruler: how to get proportions right
A picture helps you see. A measured body tells you the number. Use both, and trust the number.

**Our ruler** is the free MakeHuman body (its shapes are CC0, free for any use): an average young man scaled to 1.80 m. The tool `ruler.py` in the page cuts it into slices. The tool `overlay.py` draws our outline in red over the real one in grey.

**How to use it**
1. Load the real body with the right settings (male, female, child, old, heavy, thin are all in MakeHuman).
2. Scale it to the height you want.
3. Draw both outlines, front and side. Whole body, then the head, then the shoulders.
4. Where they differ by more than 1 cm on the body or 3 mm on the face, read the slice and change our number.
5. Clothes sit 1 to 2 cm outside the skin line. Not more, or he looks fat.

### Neck and head, average man of 1.80 m (metres)
Height is counted from eye level (1.685). Depth is counted from the ear line. This table is `NECK` in the code.

| Height | Half width | Back | Front | What is here |
|---|---|---|---|---|
| -0.045 | 0.061 | -0.080 | hidden by jaw | under the ear |
| -0.085 | 0.058 | -0.076 | 0.035 | narrowest place |
| -0.125 | 0.062 | -0.079 | 0.043 | Adam's apple |
| -0.145 | 0.069 | -0.085 | 0.040 | shoulder muscle begins |
| -0.165 | 0.080 | -0.093 | 0.033 | |
| -0.185 | 0.088 | -0.097 | 0.027 | hidden by the collar |

Shoulder line of the real man, arms a little out: 9 cm from the middle it is at 1.54 m, 13 cm at 1.52, 18 cm at 1.50, 22 cm at 1.48.

**What makes a neck look right**
- Only 4 to 5 cm of it shows between jaw and shoulder muscle. It is a short thick bridge, not a pipe.
- It leans forward. Its back curves in under the skull.
- It is deeper than it is wide.
- The head sits in front of the neck, not on top of it.
- Two soft cords run from behind the ears to the breastbone. Only a hint.

### Average woman of 1.67 m, already measured, for the next person
| Height from the floor | Half width | Back | Front |
|---|---|---|---|
| 1.57 (eyes are at 1.56) | 0.074 | -0.046 | 0.147 |
| 1.51 | 0.064 | -0.016 | 0.151 |
| 1.48 | 0.053 | -0.012 | 0.139 |
| 1.45 (narrowest) | 0.047 | -0.015 | 0.086 |
| 1.42 | 0.058 | -0.026 | 0.072 |
| 1.39 | 0.130 | -0.043 | 0.067 |
| 1.36 | 0.200 | -0.058 | 0.086 |

Joints: shoulder 0.162 out at 1.326, hip 0.099 out at 0.855, knee 0.468. Her neck is not a smaller man's neck: it is thinner for its length. Do not just scale the man down. (The engine now does all of this. The table stays for checking.)
(This table counts depth from the MakeHuman middle, so take 0.057 off to match the man's table.)

### Body shares (part of total height)
Eyes 0.936, chin 0.87, shoulder joint 0.80, elbow 0.63, wrist 0.485, fingertips 0.38, hip joint 0.52, knee 0.28.
A child is not a small adult: the head is much larger for the body. Load the child ruler.

### Face (metres from the point between the eyes)
Pupils 0.032 to each side. Eye opening 0.030 wide. Nose tip 0.036 down. Mouth 0.076 down, 0.052 wide. Chin 0.119 down. Top of the head 0.115 up. Soft and round: no hard muscles, no invented wrinkles.

## 3. How the body is built
| Part | How | Why |
|---|---|---|
| Jacket, trousers | each ONE smooth skin, cut with arms and legs held out, then brought back | sleeves never melt into the body |
| Head and neck | one skin, face painted in the surface | no patches |
| Hands | a palm, a thumb, four separate fingers | fingers in one lump melt together and tear |
| Eyes | a ball, with a lid that really slides over it | a blink looks alive |
| Shoes | one skin that bends at the toes | walking looks right |

44 bones pull the skins. Each point follows up to four bones (`blendAt`).

**Under clothes there is no skin.** Neck skin stops at 8 cm from the middle. Skin that goes on under the jacket shows through when he twists.

### Hands
A hand has its own directions. Learn them once: fingers point DOWN, the index side is FORWARD, the palm faces the BODY.
- Each finger bends in three places. The thumb swings across the palm.
- Shapes ready: `rest`, `soft`, `flat`, `open`, `fist`, `point`, `hold`, `pinch`. Mix two with `handMix('rest', 'fist', 0.5)`.
- Bend is always towards the palm. Thumb and fingers must meet from opposite sides of a thing.
- Look at every new hand shape from the back, the front and the side before you use it.

## 4. Head, neck and chest: the part people look at most
This region fails first, because everybody knows how a neck looks. Give it its own review.

### What a real neck does
- Turning happens mostly at the very top, just under the skull. Bending forward, back and sideways is shared by the whole neck.
- So the page shares it like this (`poise`): nod 46 to 58 % in the neck, tilt 55 %, turn only 24 %. The head does the rest.
- Range we allow: turn 63 degrees, back 34, forward 41, side 21. It gets softer towards the end, it never hits a wall. A turned head can nod less.

### The law
**Neck and head never bend against each other.** A recording stores them as two loose joints, and they often do. One bends left 37 degrees, the other right 84, the head points the right way, and the neck has vanished into the chest.
Take only ONE thing from the recording: where the head points against the chest. Then share that out yourself.

### If the head is always crooked or turned in one recording
The markers sat wrong on that actor. Take the average out: `cal=(from, to)` in the converter, measured where he sits or stands still. Use the same `cal` for all pieces of one recording.

### The shoulders
The arm never lifts alone. From about 30 degrees the collar bone lifts too, and it slides forward when he reaches forward (`shoulders`). Without it, raised arms look glued on.

### The skin
| Place | Rule |
|---|---|
| Chin and jaw | move with the head, 100 %. If the chin follows the neck even a little, it smears like chewing gum |
| Throat | told apart from the chin by how far FORWARD it is, not by height |
| Skin under the collar | follows the chest, and ends just inside the collar. What is not there can not poke through |
| Collar | never pulled by the shoulders. The jacket rises to its foot and ends inside its thickness |
| Side of the chest under the arm | the arm's pull fades slowly over 11 cm. Fast fading makes a hole in the armpit |

### The mouth
Do not paint an open mouth on skin: it stretches into jagged teeth. `slit` cuts the skin along the line between the lips. Behind it are real things: upper teeth on the skull, lower teeth and tongue on the jaw, a dark inside. At the corners both lips move by the same half, so the cut closes there.

### Closed eyes
The lid comes down until its lash line lies on the lower lid. The bright dot in the eye must sit deeper than the lid, or it shines through.

### Face and feelings
All controls are numbers over time. Small numbers are stronger than you think.

| Control | Range | Notes |
|---|---|---|
| `smile` | -1 to 1 | corners of the mouth, cheeks follow |
| `brow` | -1 to 1 | down is anger, up is surprise |
| `worry` | 0 to 1 | inner ends of the brows go up |
| `mouth` | 0 to 1 | the jaw opens; teeth show |
| `lids` | 0 to 1 | half closed for tired, sad or laughing |
| `eyes` | [side, up] | up to 0.45 |
| `look` | [turn, nod] | shared by chest, neck and head |
| `tilt`, `breath`, `blink` | | breath 1 calm, 2.4 after running |

| Feeling | Setting |
|---|---|
| Happy | smile 1, brow 0.6, mouth 0.3 |
| Laughing | smile 1, lids 0.45, mouth beating 4 times a second |
| Sad | smile -0.85, worry 1, lids 0.25, eyes down |
| Scared | smile -0.6, worry 0.9, brow 0.8, mouth 0.28, no blinking, fast breath |
| Angry | smile -0.5, brow -0.9, fists |

- **Eyes jump, they do not slide.** This is automatic now (section 7).
- Talking: `talkMouth(t)` makes groups of syllables with small rests. Later the real voice file can drive it.

## 5. Movement
### Where it comes from
Recordings of real people from the CMU motion capture library: about 2,500 movements, free for all uses, also in things you sell. Do not sell the recordings themselves. Credit: mocap.cs.cmu.edu.

**Ready now (37):**
- Walk: walk, slow, fast, jog, sad, angry, backwards, walk and turn back, start and stop, carry a box, climb steps
- Stand: breathe, wait, look around, turn round, squat and pick up, bend and lift, stretch and yawn
- Sit: sit down and stand up, talk, type, drive
- Hands: wave, point, shake hands, drink, phone, write on a board, shrug
- Talk: explain, big gestures, argue
- Feel: very happy, laugh, sad, cry, scared

### Adding a new one
1. Search the CMU index for the action. Take two or three recordings.
2. Draw them as stick figures (`sticks.py`). Pick the best 2 to 8 seconds.
3. Add one row to `LIST` in `retarget.py`: name, recording, from, to, settings.
   - `loop=(shortest, longest)`: find the best place to repeat, by itself. `go=1`: it travels.
   - `level=0.02`: how far the head nods on average (0.02 is level). A constant sideways tilt is removed by itself. Markers sat differently on every actor.
   - `headk=0.4`: calm an actor who overdoes the head. `air=1`: feet leave the floor level (steps).
4. Run it. It writes `moves.js`. One movement is 5 to 20 thousand characters.
5. Add a row to `SHOW`, then test it (section 9).

If no recording fits, combine: `{ move: 'sit', upper: 'type' }` takes the legs from one and everything above the waist from another. That is how he types and drives while sitting.

### What the converter does, and why
| Step | Why |
|---|---|
| Copies directions of bones, not positions | the actor had other arm and leg lengths |
| Scales travel by leg length | steps fit his legs |
| Finds when a shoe is still, and locks it there | no sliding |
| Lowers the hips if a leg would be too short | no stretched legs |
| Bends the toes when the heel lifts | the shoe stays on the ground |
| Repeats a loop three times, locks again, keeps the middle | the join of the loop is steady |

### What the page adds on top (`wear`)
Order matters: hips, spine, neck and head, arms, then hands to their goals, fingers, legs to the feet, face last.
- Arms are pushed out if they would go into the ribs or hips.
- `touch` brings a hand exactly to a thing: `sip` (cup to lips), `ear` (phone), `side` (box). It also turns the hand the right way, and the forearm turns with it.
- Knees and elbows keep the direction the real person gave them.

## 6. The dummy first (the method for good movement)
Clothes, ink and a face hide bad movement. Simple shapes show it at once. Animators call this blocking.

**The dummy** is made of boxes, balls and rods on the SAME joints as the man. His left side is blue, his right side orange. A red dot on the floor shows where his weight is. Press **Dummy** in the page.

**The steps**
1. Get the movement (a recording, section 5).
2. Put it on the dummy. No clothes, no face.
3. **Review 1.** Look from the front, side, back and top. Write down every fault. Then read the numbers.
4. Fix the CAUSE (the converter or the rule), never one single picture.
5. **Review 2.** Draw everything again and look from every side again. New faults come out once the big ones are gone.
6. Put the man on. He uses the same joints, so nothing can change. Compare the two side by side.

**What to look for, one part at a time**
| Look at | From | Ask |
|---|---|---|
| Weight | side, top | Is the red dot near the feet? When he bends, do the hips go back? |
| Legs | side | Standing: is one knee nearly straight (8 to 15 degrees)? Bent knees look weak. |
| Back | side | Walking: 2 to 4 degrees forward. Fast: 4 to 8. Sad: 7 to 9. Never backwards. |
| Shoulders | front, back | Do they rock like a duck? Level enough? |
| Arms | side, front | Do they hang beside the legs, not in front? Both the same distance out? |
| Feet | side, top | Does a foot slide? Does it step? Does it rest on the floor when it should be in the air? |
| Paths of hands and head | all | Smooth curves, no corners |
| Whole body | all | When an arm acts, do the hips and chest answer? |

**The numbers (tools `tool-dump` and `tool-dummy`)**
| Number | Good | What it finds |
|---|---|---|
| Weight in front of the ankles, standing | 4 to 5 cm | stooping, falling over |
| Biggest change of speed of a joint in one picture | under 2 m/s (fast arms 2.6) | yanks and snaps the eye only feels |
| Turning speed-up of a joint | under 300, fast arms 500 | a joint that flips |
| Shoe drift | 10 mm | skating |

Nine pictures of a movement are not enough: a leg once kicked up 45 cm between two of them. The numbers check every picture.

**What the code now does by itself**
- `balance`: works out his weight, moves the hips over the feet, lets the straighter leg carry him.
- `posture` in the converter: `lean` (degrees), `rock` (how much side rocking to keep), `even` (makes both halves of a walk alike), `swing` (bigger arm swing), hanging arms.
- `planLife`: when he starts or stops walking it finds the foot that stays and steps with the other. When feet do not match he takes two small steps.
- When only the upper body changes, the hips follow by almost half.

## 7. Micro movements: the small things that never stop
Bigger movements tell the story. These tell that he is alive. If the viewer notices one, it is too big.

| # | What | Size | Pattern |
|---|---|---|---|
| 1 | Weight wanders | 3 to 4 mm | feet stay, hips drift, legs answer |
| 2 | Breath | chest 0.5 degree, collar bones 0.7 | in is quicker than out. `breath: 2.4` is deeper AND faster |
| 3 | Head never quite still | 0.6 degree | slow, uneven |
| 4 | **Eyes first, head after** | up to 26 degrees | the eyes jump to where the head WILL point, then hold still on it while the head arrives |
| 5 | Blink on a big look | 0.2 s | every eye jump over 20 degrees |
| 6 | The hand trails | 45 % of what the arm did in the last 0.075 s | wrists follow, never lead |
| 7 | Fingers | 3 degrees | each on its own clock |
| 8 | Face | brow 7 %, mouth corner 5 % | slow |

| Feeling | Setting | What it does |
|---|---|---|
| Talking | `talk: 1` (arguing 1.6) | small nods on the beats of the voice |
| Laughing, sobbing | `shake: 1` | ribs and shoulders jerk, the head answers a moment later |
| Afraid | `tremble: 0.8` | fast tiny shaking, shoulders up |

**The law of overlap:** eyes, then head, then chest, then hips. Arm, then wrist, then fingers. Things that start together look like a machine.
**How it is made:** everything comes from the time `t`, no memory. `microAt` looks 0.9 seconds ahead in the plan to know where the head will go, and 0.075 seconds back to know where the arm was. Any picture can be drawn again. Cost: 0.03 ms for a whole pose.
**Write no eye curves by hand** unless the story needs a certain look. The automatic eyes hold still in 71 to 86 % of the pictures where the head turns (hand made ones: 0 %).

## 8. Directing him
```js
// name: [tab, title, plan, what happens over time]
greet: ['Hands', 'Arrive and greet', [{ move: 'walk', for: 3.4 }, { move: 'stand', from: 1, for: 1.0, mix: 0.5 }, { move: 'stand', from: 2, for: 2.6, upper: 'wave', mix: 0.45 }],
  (t) => ({ smile: over([3.0, 0.1], [3.8, 0.9])(t), hands: { R: handMix('rest', 'open', over([4.4, 0], [4.8, 1], [6.4, 1], [7, 0])(t)) } })],
```
- `for`: how long. `from`: start inside the movement. `mix`: seconds to melt into it (0.3 to 0.55).
- The next movement starts by itself where the last one ended, facing the same way, feet on the same spot.
- `over([time, value], ...)` is a smooth curve. Everything is worked out from `t`, so any moment can be drawn again.
- **One action at a time, and let it finish.** Leave 0.3 to 0.5 seconds of stillness between two actions. Real people settle.
- Something must always be alive: breath, weight, eyes. `stand` already has it. Never freeze him.
- Change from sitting to walking only through `standup`.

## 9. The one test
```
node dump.js human-engine.html dump.json '{"sex":"female","age":27}'     (writes every joint of THIS person, 60 times a second)
python3 check.py dump.json       (2 seconds)
```
| Word in the answer | It means | Limit | Go to |
|---|---|---|---|
| BALANCE | weight not over the feet | 2 to 8 cm in front of the ankles | step 5 |
| LEGS | both knees bent | the straighter one under 32 degrees | step 5 |
| YANK | a joint jumps between two pictures | 2.0 m/s, quick arms 2.8 | section 10 |
| NECK | outside human range, or neck and head fight | section 4 | section 4 |
| FLOOR | shoe under the floor | 6 mm | step 5 |
| SKATE | shoe slides while flat | 15 mm in a second; 90 where he really steps | step 5 |
| DEAD | head frozen for half a second | | section 7 |

Result of this version: 10 people x 37 movements, **363 of 370 pass**, dresses included. The seven rests: raised arms in joy on the two heavy people, one write, one fast walk, and shoes of a girl and an old woman that slide 15 to 21 mm in joy and laugh.
The test can not see beauty. After PASS, always look:
- the hardest neck moment of every movement (`neck.py` names it), from 8 sides and above;
- mouth open, eyes closed, big smile, close up;
- both arms up, arms wide, one arm across the chest;
- then the video, once at normal speed and once slow.

Say honestly what was not tested.

## 10. The pattern book: what you see, why, what to do
Read the big patterns first. Almost every fault is one of these seven.

| Pattern | How to recognise it | Always the same cure |
|---|---|---|
| **Two loose joints fight** | the end points the right way, the middle is gone | take only the end direction, share it out |
| **A rule switches on** | a jump in one picture | let the rule fade in and out |
| **A marker sat wrong** | the same crookedness all the time | subtract the average |
| **Neighbours follow other bones** | gaps, holes, layers poking through | same bones, or fade slowly |
| **Paint on stretching skin** | jagged, smeared | cut it and put a real thing behind |
| **Everything starts together** | robot | offset: eyes, head, chest; arm, wrist, fingers |
| **Trusted one view** | "it was fine from the front" | 8 sides and above |

### All faults so far
| What went wrong | Why | Rule now |
|---|---|---|
| Neck was a long thin pipe | made by eye | cut it from measured slices |
| Shoulder muscle came out twice too big | soft joining swells a shape | draw it 1 to 2 cm smaller, then compare outlines |
| Face sat 1 cm too far back, forehead ran away | never checked from the side | always compare the side outline |
| Belly and thighs too thick | cloth added on top of a guess | cloth 1 to 2 cm outside the real skin |
| Skin showed through the jacket | skin went on under the cloth | cut skin away 1 cm under the collar |
| Fingers tore when the hand closed | fingers were one lump | separate fingers, always |
| Fist had a hole in it | only two finger joints | three joints |
| Index finger had a dent | the thumb's bone pulled it | the thumb is its own piece |
| Cup floated above his nose | the hand was brought to a point, but not turned | a grip has a place AND a direction |
| Standing man stared at the floor | each actor's head markers sat differently | set `level` |
| Neck looked crooked for a whole movement | that actor's head markers sat tilted | the converter takes the average tilt out, always |
| Hands too high when legs and arms came from two recordings | the lean of the body was lost | keep the chest leaning as the actor leaned |
| Legs too wide while drinking or writing | that actor stood that way | take legs from `stand`, the rest from the recording |
| "Angry walk" was a man waving his arms | trusted the title | look at stick figures before you choose |
| Feet slipped 8 cm where two movements met | lined up by the hips | line up by the feet when both are down |
| Walking loop slipped 2 cm at the join | feet were mixed after they were locked | lock again after making the loop |
| Every standing pose stooped over the toes | the recording's hips sat too far forward on our body | `balance` keeps the weight 4 to 5 cm in front of the ankles |
| Arms jumped in seven movements | the rule "keep arms out of the body" switched on suddenly | every rule must fade in and out |
| Feet spun between steps in slow and sad walk | a turn was written the long way round | always store the short way |
| Hips yanked 5 cm when he bent right over | "forward" was read from his front, which pointed at the floor | read forward from his side |
| Crossed leg lay on the floor, then kicked up | any still foot was treated as standing | planted means still AND near the floor |
| Forearm flipped when the elbow closed | each bone chose its own hinge | one hinge for both bones |
| Feet slid when he stopped walking | two movements were simply mixed | one foot stays, the other steps |
| Knees snapped straight | leg pulled to its full length | never quite straight |
| Leaned back on a stool with no back | the actor had a chair | set `lean` for the seat he has now |
| The chin smeared when he turned his head | chin was tied partly to the neck | all skin above the jaw line belongs to the head |
| Head sank into the chest, neck gone | neck and head bent against each other | `poise`: take where the head points, share it out |
| Head always turned the same way in one recording | markers sat turned on that actor | `cal`, same window for all pieces |
| Raised arms looked glued on | collar bones never moved | `shoulders` |
| Skin patch on the back of the jacket when he looked round | skin went on under the cloth and turned with the neck | end the skin inside the collar; below it follows the chest |
| Ragged collar, small holes beside it | two layers of cloth on top of each other, pulled by other bones | one layer ends inside the thickness of the other; both follow the same bones |
| Hole in the armpit with arms up | the arm's pull stopped too suddenly | fade it over 11 cm |
| Vampire teeth | teeth painted on stretching skin | cut the skin, put real teeth behind |
| Closed eyes looked like blind balls | lash line hidden, bright dot shone through the lid | stop the lid on the lower lid, sink the dot |
| Stare, or eyes sliding with the head | eyes were fixed to the head | eyes first, hold still, head follows |
| Closed eyes looked blank | lid stopped short and had the same colour | lid goes right down, a little darker, with a lash line |
| His feet were hidden by the buttons | picture filled the whole page | the picture makes room for the buttons |
| Woman looked like a man with long hair | hands, shoulders, waist not hers; his Adam's apple; his walk | survey numbers, section E |
| Lips folded or made a beak | two face points 6 mm apart moved in different directions | neighbours keep their order; lips move as one thing |
| Neck patch, ragged neckline | two skins in the same place | one skin that goes on under the shirt; shirt always 7 mm above it, one clean cut |
| Skirt bulged at the hips, knees cut through | upper part followed the hips, lower part a different map | one map for the whole skirt, thighs carry it |
| Hands and forearms sank into belly, skirt, face | the rule knew a rough oval, not THIS body | rings read from his own finished shape |
| Trouser waist came through the shirt at the back | hem followed the hips, trousers followed the legs | below the waist the hem moves as the trousers do |
| Sleeves came off the arms after a hem repair | a new type name (`shirt`) that two older rules (`settle`, `clothAt`) did not know | when you add a type, search the code for every place that names the old one; run `whole.js` |
| Neck stood up like a post | shoulders flat and puffed, slope muscle in the wrong place | section "Neck, head and shoulders" |
| Neck wide like a bell | slope muscle was part of the front of the neck | tube in front, muscle behind |
| Cloth patch beside a slim neck | the shirt was solid, and its cut face was seen | real upper chest under the shirt |
| Fold or lump under the chin | throat points passed each other; the library's old head | keep the order; age only by measured numbers; lift the head |
| Children looked like small, sad adults | adult face made smaller, inner brows down | table for each age; round cheeks, short nose |
| Child's skull came to a point | only one point at the back was moved | move the whole back of the head |
| 40 and 85 looked the same | nothing was measured | the ageing table |
| Upper lip too tall | the face field was too soft between points 6 mm apart | sharper field (0.000025) |
| Moustache looked like a comb | straight bar with straight strokes | two drooping halves, slanted strokes |
| All feelings had the same eyes | the lid was hidden at rest, so it could not move | lid visible at rest; wide and narrow are muscles |
| Thinking, doubt, proud, tired looked alike | only the mouth moved, and only a little | brows one-sided, lids, head and gaze |
| A round face came out thin from a photo | outline dots taken as exact places; cheeks used to repair the jaw | outline dots slide; unseen parts stay near the average |
| Hem trembled on a man who stands still | recording noise, and two neighbour steps that did not agree | smooth the pull; both steps use the same sum |
| Shoes slid on small and big people | the ankle was scaled, but the shoe turns on its sole | scale the point that touches the floor |
| Heavy man's arms jumped | the "stay out of the body" rule was too hard for a big belly | the rule gets softer as the body gets wider |
| Heavy man looked like steps, ring by ring | each ring of numbers grew alone | smooth the rings with their neighbours |
| Code died after a small edit, twice | a `//` note in the middle of a line hid the rest | in the middle of a line write `/* note */` |
| Far faces looked like a black scribble | pen lines kept 1.5 pixels while the face shrank to 40 | the pen rule (section F); `uCap` in the pen shader |
| White dots for eyes, far away | eye white is the brightest thing in the face | eye parts darken when one pixel is bigger than 4 mm |
| Fingers moved like a mitten | middle, ring and little finger shared one set of bones | three bones for each finger |
| The wave looked like a flag on a stick | arm, wrist and fingers moved at the same moment | each one later than the one before |
| The walk hesitated at every step | two rows of the recording stood still at the hips | even out the forward speed when the recording is read. Found only by the jump critic on a whole film |
| A person jumped at a change of movement | a movement was cut off before it had melted into the next | never insert a pause shorter than 0.7 s |
| Shoes crept while standing | the turning point of the shoe jumped between heel and ball | a softer change (5.5 cm instead of 3) |
| Heavy arms jumped in joy | the "stay out" rule was still too hard | softness grows with the belly (x 2.2) |
| Long hair had a ball behind the ear | two hair pieces met with a thick joint | same thickness and same place where they meet |
| Wrinkles looked like strings of beads | the line was tested against 9 dots | test against the pieces between the dots |
| Old man's face was yellow and burnt out | evening light, glow and sun rays added up | skin gets less of each; glow 0.3 |
| Faces against the sun were almost black | the shade colour was made for walls | skin has its own, lighter shade |
| Head slipped out of a close picture while talking | the camera looked at hips plus a fixed height | the camera reads the real head of the movement |
| The hand critic said "50 mm deep", the picture was fine | near an armpit the nearest cloth looks away from the hand | look at the picture before repairing |
| Bits of fingers were hidden under a skirt they only hung beside | the list of hand bones did not know the new finger names | a new bone or kind name must be added to EVERY list of names; search for the old name first |
| Two parts of the page used one name and everything stopped | car code and people code both had `bodyAt` | wrap old code in its own function |

**Adding a line:** write what was SEEN, the true cause, and a rule another model can follow. If the code can prevent it, change the code and say so.

## 11. Speed
| | Measured (no graphics card, 1280 x 720) |
|---|---|
| The man alone, version 4 of the scene file | about 195 ms |
| A person of the engine: same cost as the first man. New person 90 to 130 ms, new face 45 ms, one pose with cloth and arm safety 0.09 ms, eight people 1.2 ms | |
| This man: new neck, separate fingers, 44 bones, recordings | 160 to 185 ms, 380,400 triangles in the whole picture |
| The dummy | about 80 ms |
| Working out one pose, with balance | 0.03 ms |

- All 37 movements together are 523 thousand characters. They are read once at the start.
- Playing a movement costs almost nothing. The skins and dots cost everything.
- Fine triangles go to face and hands. Cloth can be coarse.
- Parts outside the picture are not sent.

## 12. Not built yet
Two people touching. Lying down, fighting, dancing. A real voice moving the mouth. Coats, long skirts, hats, wind. Finding the dots on a photo automatically. Crooked faces (left and right are the same). Recordings of a real woman, child or old person: all movements come from adult actors and are fitted. Babies under 3.
Known weak spots: `wait` is the least natural movement; feet shift 2 to 4 cm in turn round, squat, sit down, start and stop.

## 13. Tools inside this page
Search the HTML for `id="tool-ruler"`, `tool-overlay`, `tool-bvh`, `tool-sticks`, `tool-retarget`, `tool-dummy` (drawing and numbers), `tool-check` (the one test), `tool-dump`, `tool-measure` (bodies to numbers), `tool-facefit` (test of the photo match), `tool-poke` (cloth critic), `tool-touch` (hands critic), `tool-whole` (in one piece), `tool-facenum`, `tool-slice` (neck) and `tool-sheets` (pictures of many people side by side). Small Python and Node programs (numpy, opencv, playwright). Put them in one folder with the recordings in `bvh/` and the MakeHuman files beside them.


## G. Logic, light and camera (version 7)
Read `docs/CINEMATOGRAPHY.md` in the app for the full rules with sources. Here: how it is built, and what went wrong on the way.

| Part | File | How |
|---|---|---|
| Quieter movement | `life.js` tame, `logic.js` AMPS | each recording is pulled towards its own average pose, standing ones towards the calm standing pose. Feet stay as recorded, so nobody slides |
| Resting arms | `life.js` restArms | every joint drifts about one degree on its own slow clock, plus the breath |
| Long hair | `life.js` maneOf | the hair below the ears hangs on its own bone; 70 points of hair are held against about 900 points of neck, shoulders and back and pushed out |
| Free ways | `logic.js` routeOf | corners of all things, 25 cm wider; the shortest string round them; corners are rounded |
| Seats | `logic.js` SEATS, `story.js` | he walks to the exact spot from which the recorded sitting down ends on the seat; hips move to the seat height; the legs are solved again |
| Do it or cut | `story.js` castActor | the person is planned a second time from the cut on, already sitting |
| Who looks at whom | `logic.js` attention | only when the form gives no look |
| Moods | `logic.js` MOODS, `cine.js` | contrast, colour, shadow tint, light tint, corners, direction of the key |

| What went wrong | Why | Cure |
|---|---|---|
| Hair went into the shoulders when the head turned | hair was shared between head and chest bone | a bone of its own, pushed out of the body |
| People stopped up to 60 cm beside the goal | a walk may only stop on a good step | try six lengths, take the nearest, share the last centimetres out over the last stretch |
| He walked through the kitchen cupboard | only things blocked the way, not parts of the place | every solid part of a place blocks |
| He stood in the table before sitting | the free-spot filter moved the sitting spot | the spot before a seat is exact, only the way to it is planned |
| Hands hung in the air on a stool | the recording had armrests | hands lie on the thighs on every seat |
| White rooms burned out in "tense" | contrast was a straight line | a soft S curve that never passes white |
| Everybody stood in the shadow of a side wall | walls threw shadows | side walls throw none, as in a studio |
| The nearest shot showed the forehead | the plan did not know the bent head | the camera aims at the real eyes, measured once per shot |
| A person looked for somebody 1 m in front of him | nobody checked the story | `find`, and the critic asks for 2 m or more |

## H. Making one thing look more real (23 Dec 2026, 2nd update)
| What | File | How |
|---|---|---|
| New shapes | `props2.js` softBox, turnedGeo, plateGeo, unroll | round edges, lathe shapes, cut outlines, repeated pieces |
| What makes a thing look poor | `check.js` thingLook | too few pieces, one colour, razor edges, no small details, loose pieces |
| Is the new one allowed? | `check.js` checkThing | same size, nothing loose, really different |

Fault found on the way: a thing that one film made its own stayed in the next film. Cure: `openFilm` throws away what the last film made its own.

## I. The restaurant lesson (23 Dec 2026, version 8)
His own film "she walks in" was the test. Every fault in it is now a rule of the engine, so no director has to remember it.

**The three questions for every movement: What moves this object? Where are both hands? What do the feet do?**

| What looked wrong | Why | Cure | Where |
|---|---|---|---|
| The door opened by itself | the leaf had its own clock | the leaf is calculated from the body: palm, foot, elbow and hip each ask for an angle, the largest wins; it opens at most 2.5 rad a second, so the hand is on it early; a closer shuts it softly | `story.js` doorBy, leafAt |
| The leaf cut through her | the angle followed only the hand | six points of the body are tested, the backward pass starts the door in time | doorBy |
| He slid back with the chair like a statue | the chair moved, feet and hands knew nothing | hands to the seat edge, legs push, chair goes, then left foot, right foot | scoot, shuffle, stepsAt |
| He rose with hanging hands | recording had armrests | hands leave the seat edge as the weight comes on the feet | `life.js` side_ |
| Hands floated while sitting down | same recording | hands go to the thighs from 8 percent of the way down (a woman smooths her skirt) | wear, lap |
| Fingers sank into the table | hand was placed at the table's middle line | palm rests on top, 2 cm above, only when the chair is really drawn in | atTable |
| He pushed her with dead feet, she slid with dead feet | only the chair was moved | he leans and steps after it, she lifts and sets her feet | shuffle for both |
| Two people did one thing at different times | each was planned alone | plan in turns: he up to the pull, she, he with the push, she again with the ride | `logic.js` castPair |
| Head dived over the plates | the actor bows about 50 degrees | 14 degrees less in the hips, 9 less in the chest | A.bow |
| Brown eyes turned blue in shadow | iris took the violet shadow colour | iris keeps 55 percent of its own colour | `kit.js` iris |
| Half of the picture was floor | far shot after far shot | critic: never three in a row; hands shot; near shot of the one who watches | `check.js`, hostShots |
| The camera went to a guest in the corner | auto shots counted everybody | who does nothing and is alone does not count | autoShots |
| Two far apart did not fit into a phone picture | ceiling limits the height | show the first of them and follow | shotGeo |

**Order for testing a new action:** 1 print the plan (who is where, when). 2 look from the side, one picture every half second. 3 look from above for doors and tables. 4 look at the hands from 1 m. 5 only then choose shots.

## J. The second restaurant lesson: reasons, flow, light, ink (23 Dec 2026, version 9)

| What looked wrong | The real cause | Cure | Where |
|---|---|---|---|
| People at the table shivered, the same movement over and over | the sitting recording is 0.9 s long and loops; the head drifted about once a second; a speaker nodded on a sine wave | sitting plays 16 times slower, standing 1.5; drift about once in 4 s; nods have their own moment, size and length, and 4 of 10 are left out | `life.js` MOVES, nods, microAt |
| He walked round the table in pieces, with a glitch | the way was a row of straight walks, glued at corners: hips jumped (55 m/s2) and feet slid (32 mm) | one straight walk is **bent along a curve** like a ribbon: each foot moves to the place on the curve that belongs to how far it has come. A planted foot stays planted. Now 22 m/s2 and 12 mm | `life.js` ribbon, onRibbon, bendBody; `logic.js` roundOff |
| He squeezed past behind her | shortest way | the side behind a standing guest is closed for the host | `story.js` d.seats |
| She looked round for no reason | he was the only one there, in front of her | his table stands across the room, guests sit there, `find` shows them through her eyes, he waves because she has not seen him; empty room = reported | `logic.js` expand, finds; `story.js` lookRound |
| Nobody saw who opened the door | the camera waited inside | `door: out`: step, shoes, up along her, hand on the door, focus travels with it; `door: in`: light falls in with her | doorShot |
| She was suddenly at the table | her walk happened while we looked elsewhere | the auto director films start, walk, arrival | autoShots |
| Rooms looked flat | the finishing layer (beams, dust, glow) was switched off without a sky | an invisible shutter with window openings between sun and room; beams, dust inside the beams; own opening for a face in near shots | shutterFor, roomLight, sunAtShot |
| No black-and-white opening | it had to be asked for in the form, and nobody did | it is now the rule: first scene and every change of place or time | inkOf |
| Fade to black never worked | the line stood behind a comment sign | own line | `cine.js` |
| The light jumped a hair at 11, 33, 34 and 35 s | it was centred on whichever picture of the shot was drawn first, and two computers drew one film | centre, size and face light come from the middle of the shot; `rev/same.js` compares | midOf |
| Staring eyes, violet eyes in shadow | lids fully open; iris and white took the shadow colour | lids rest at 13 percent; iris keeps 80, white 50 percent of its own colour | extraOf, `kit.js` |

**A rule that must be asked for is forgotten. A rule that is the default is kept.** So the sign of the style, the light and the reasons are defaults of the machine.

## K. The third restaurant lesson: no robot, and the lamp takes over (24 Dec 2026, version 10)

| What looked wrong | The real cause | Cure | Where |
|---|---|---|---|
| He stood up, stopped, turned, walked, stopped, turned twice | walk recordings are straight, so every change of direction was its own "turn on the spot" of 0.6 s | **twist**: on the ribbon the body has a second angle that belongs to the place on the way. At the start it runs from the old direction to 0, at the end from 0 to the direction of arrival. A planted foot has a fixed place, so it never turns under him | `life.js` twistAt, bendBody; `story.js` walkTo (flow, arrive) |
| He had to turn 150 degrees behind her chair | he came from the front | two extra points: a small bow round the chair | walkTo (curl) |
| Rising ended before walking began | parts were played one after the other | rising is cut at 1.62 s and goes on under the first step | rise(true), planAt |
| She arrived before the chair was out | her start was timed to the old, slower turn | she turns to him 2.5 s before, walks 0.75 s before the chair is ready | castPair |
| He stood 0.4 m too far forward | his place was measured in the middle of a step | measured after the feet have come to rest | d.seats |
| The end was lit like noon | one light for every scene | lamplight: a point light with a 134 degree shadow map, a cone, light back from the tablecloth, other lamps at a third, room light from 62 to 36 percent | `story.js` lampOf; `kit.js` lampFall |

Measured: hardest push at the hips 56 (first version), 22, now 13 m/s2.

**Recording again costs time: `rev/reuse.js` compares three pictures of every shot and keeps the shots that did not change.**

## L. Heads and dust (24 Dec 2026, version 11)
- **Head like a motor:** every turn took 0.55 s, whatever its size, and followed the other person exactly. Now a spring with weight (`story.js` headFlow): eyes at once, head after, shoulders 19 percent and later; changes under 6 degrees only with the eyes; less while sitting down.
- **Dust like fireflies:** the specks pulsed and were too big. Now a third of the size, no pulse, slow drift, faint (`cine.js` sparkle).

## M. One light, reactions, glints (25 Dec 2026, version 12)
| Mistake | Cause | Cure | Where |
|---|---|---|---|
| Her dress jumped from dark to bright red at a cut | the door shot had its own sun behind her; the next shot had the window | no own sun inside; a pool of light where a walking person starts and ends every shot | `story.js` doorShot, sunAtShot |
| The colour patch jumped at the cut | ink started before the cut | ink starts with the inside shot | inkOf |
| She stared ahead while he walked round her | her eyes were on him, but the head gave up behind 95 degrees and he covered her in the picture | `attend`: more reach and 39 percent shoulders; looks at the chair, a small smile; her own shot | `logic.js` attention, hostShots |
| Dust looked dead | no life at all | one speck in fifteen glints once in 7 to 13 s | `cine.js` |
**Dust that nobody could see:** 760 specks for the whole room gave close shots none at all (measured with `rev/dust.js`: brightest speck 3 of 255). Now the specks fill a box round what the camera sees (`uBox`), so each shot has the same faint amount. Always measure "subtle": too subtle is zero.

## N. The floor (25 Dec 2026, version 13)
**The restaurant film is the minimum.** `tools/studio-check/floor.js` plays it and fails when light, dust, shot lengths or shot sizes get worse. Run it before every update of the player.
| Mistake | Cure | Where |
|---|---|---|
| A weak form was "worth a look" and went into the MP4 | the app repairs what is certain (camera, own sun, missing look, wrong start place), the rest is "below your minimum", and the film is checked again before the MP4 | app `studio/ink.js` lift, gate |
| Turned on the spot before a walk (kitchen, park) | he turns during his first steps, any angle; with no "face" in the form he already faces his way | `story.js` walkTo |
| Walked to a chair, stopped, turned twice | a small bow round, last bit while standing still | d.sit with pull |
| 20 s in one picture | cutLong: over 7.5 s (own shots over 9 s) is cut into near and far | `logic.js` |

## O. Bodies with a target (28 Dec 2026, version 14)
**The law: no movement without a target.** A recorded movement chosen by its name ("bend", "stretch", "point") does not know what is in front of the person. It bent and picked up nothing. Now the model writes `{"at", "act", "on"}` and `acts.js` works out the body.

How one action is made, always in this order:
1. **Eyes** go to the target 0.2 to 0.4 s before the hand.
2. **Feet:** he walks to the right distance (`stand`, `front`), small corrections are one step.
3. **The thing is placed first** (`carryPose`, `digPose`), the hands are then put on it (`carryHands`, `barHand`, `sideHand`). So no tool floats.
4. **The body** goes only as deep as the hands need (`reachBody`): five shapes of bending (bow, squat, dig, push, pull), hips do most, back some, chest little.
5. **The hands** close on it, the weight stays over the feet (`balance`).

| What looked wrong | The real cause | Cure | Where |
|---|---|---|---|
| Dark ring in every picture | two rings: the lens (a different strength for each mood) and the burnt edge of the paper | both off; only "memory" keeps a soft one | `logic.js` MOODS, `story.js` setSize |
| Everybody stood with bent knees, as if leaning | the actor let one hip hang, so one knee was always bent | pelvis made level, feet side by side, knees nearly straight (`straight`) | `life.js` levelHips, balance |
| Body jumped down in one picture (hips 13 m/s) | the bending was asked for the hand ON ITS WAY; the answer goes nothing, nothing, all the way | ask for the END of the reach, then go there together with the hand | reachBody |
| She bent to the floor while she only read | the letter hangs on her chest; bending moves the letter, so she chased it | a goal that moves with his own body never makes him bend (`rk: 0`) | actBody |
| She bent to open a door that was near | an arm that hangs is already straight: it counted as "too far" | compare with how straight the arm was | reachBody |
| Hands held a box at its front and back | the sides came from the box, not from the person | quarter turns (`qt`): always the two sides left and right of HIM | turnedHold |
| Wrist bent 160 degrees | a grip asked for it | the fingers follow the forearm (`sideHand`), at most 75 degrees (`easeWrist`) | acts.js |
| Hand turned over in one picture | elbow direction and arm direction were the same line; half a turn left or right | the elbow goes out and back then (`poleOf`); the forearm stays out of half turns | acts.js, `life.js` |
| Book and notepad showed their back to the reader | tilt sign | the page looks at his face | read, write |
| Cup and bottle were carried lying down | a hanging fist holds things level with the floor | things that must stay upright: forearm forward (`upHand`) | acts.js |
| Two people walked as one body | same start, same goal | `walkApart`: one of them walks beside the other | acts.js |
| Hand shots showed somebody's back | the camera followed one finger from a fixed angle | `handsSpot`: rests on the place of the work, from the side where the camera is | shotGeo |

**Three tests, always all three** (in this folder): `acttest.js` (every action from three sides + measurements), `jumptest.js` (every action on six body types: anything that moves faster than a person can), `bodytest.js` (whole films). The eye misses a jump of one picture; the number does not.

Measured limits: hand 5.5 m/s, hips 2.6 m/s, wrist 78 degrees (pushing 100), elbow 156, back never more than 22 degrees backwards.

## P. Any story: clothes, actions, places, and a machine that repairs itself (28 Dec 2026, version 15)
**The idea.** The model never draws. It chooses from good things, and when the story asks for something that is not there, it gives a short RECIPE; the machine builds it with the same quality as our own things. So a weak model cannot make something ugly, only something simple.

| What | How | File |
|---|---|---|
| Clothes | painted in the shader at the coordinates of the reference body, so they fit every size: 12 cuts, 6 patterns, 31 ready outfits; hats, bags, badges hang on bones | `tailor.js` (copied into kit.js), `wardrobe.js` (copied into figure.js): change both |
| New actions | a recipe: a path for the hand round the point of work, seconds for a round, a tool, what the other hand does. The body follows with the solver of the ready actions | `acts.js` RECIPES |
| New places | a recipe: room (size, wall, floor, light, door, pipes) or land (ground, far view on three sides, nature, houses). The back wall is always at z = -2.2, so the same numbers work in every room | `places2.js` |
| Lying | the standing body laid down, upper body raised on a pillow, blanket by itself; bed, sofa, ground | `story.js` layDown |
| What belongs together | a door in a street gets a house, somebody in bed gets a blanket, a small thing "at" a table lies on it, a gentleman takes his hat off indoors, evening rooms get a lamp | `story.js` extras |
| Repair 1, the form | wrong words become the nearest right one, places and spots are moved inside, cuts that come too fast go | `repair.js` repairForm |
| Repair 2, the camera | the finished film is looked at shot by shot; a hidden, cut off or turned away face, idle hands, a bent person: other size or other side, up to 6 rounds, best one kept | `repair.js` mendShots |

**Only a form that cannot be played asks for a repair.** Everything else is a small idea, folded away. Before this, a film could ask for repairs for ever.

**The plan comes first.** The model writes one line for every scene (words, what we see, place, what is new), and only then the scenes. This one change made the pictures follow the voice: tested with Sonnet on two different stories, four prompts, no repair asked.

| Mistake | Cause | Cure |
|---|---|---|
| Every scene was a talk in the same room | the lists were short, and the prompt asked for shots, not for pictures | plan first, "the nouns and verbs of the sentence are what we must see", scenes already seen are listed |
| A map lay under the desk, the hand shot was black | "at" the desk means ON the desk for a person | a small thing on the spot of a table is put on top |
| A shot of the hands showed trousers | hands with nothing to do | such a shot becomes a bust |
| A red car in 1854 | "like" named an own place, it was read as the ready "street" | "like" may name an own place; the story has its own time |
| Side shots looked into nothing | the far country stood only at the back | it goes round on three sides |
| The face in bed was cut off | the eye was guessed 16 cm too high | measured on the real bone |
| A second copy of a man stood in front of the camera, but only in the finished film | he has two bodies (with and without hat); the hide code went by name. Single pictures never showed it | hide by body; `playtest.js` plays a film in order and counts the people in every picture |

## Q. One journey, one light: the planning engine and the light engine come into Living Ink (28 Dec 2026, version 16)
**Why.** The pump film of version 15 told the story in pictures, but it had 41 cuts in two minutes, one blur for everything, and light by the clock. Nyenz: "Why isn't it a continuous flow? Why is there no direction on what to focus on?" His two engine packs already had the answer.

| Idea | How it works here | File |
|---|---|---|
| Moments instead of shots | a scene has `beats`: a time or word, ONE main thing, what is with it. No camera words | flow.js beatsOf |
| One camera | for each moment up to 18 places to stand are tried and priced (free view, face, other people, cut-off heads, light from the side); the best CHAIN wins, not the best picture. It arrives 0.12 s before the word. A cut only where no way is good | flowPlan, priceOf, wayPrice |
| From place to place | the new place bleeds through the old one like ink, from the main thing outwards; both keep moving | story.js pBleed |
| Focus | wide = sharp all over, near = only the main thing; the sharp point travels in the last part of the way | flowBlur, focusOf |
| One light for a scene | from the side, a little from behind; it does not change with the camera. At night the nearest real lamp | openFlow, lampOf |
| Light on the main thing | a pool in the real room (not a ring on the picture): the rest gets quieter and cooler, the main thing gets a soft light and a thin bright edge | cine.js uMain, uDimK, uRimD |
| Dressing | 38 groups of things that belong together; the machine finds a free wall, table or corner, away from people, doors and ways. Without a word it knows what usually stands in such a place | dress.js |
| Great first view | `intro`: starts low and near, rises and goes back, 4 to 7 s | standAt |
| Buildings | one line: style, wide, floors, columns; 14 styles | makeBuilding |
| Contact | people step out of things and out of each other with real steps; who does not reach stands nearer; a decoration in the way is taken out | repair.js mendContact |
| Situation, journey, causes | the model writes first: power, danger, secret, how did they get here; then a plan in which every line says how the eye comes from the line before | ink.js STEPS |

**Old videos** keep their shots and their look: only scenes with `beats` or `flow` use the new way (the old scenes are a test: `old-recipes.json`).

| Mistake | Cause | Cure |
|---|---|---|
| Night room black, though a lamp stood there | the lamp on the ceiling was "nearest" on the floor plan | measured in the room, height counts |
| The camera looked at an empty floor | the main thing could not be seen from anywhere, and the least bad place won | price over 6.5: look at the person who has to do with it |
| The camera jumped at the start of a scene | the way from the last scene and the way to the next moment overlapped | the first way lies over the second |
| Face cut off while digging | the plan knows a straight back, the body bends | the head is measured on the real body while he works |
| We saw the back of a head | he stood with his face to the wall | he turns half round before the moment |
| The hand let go of the shovel | the rule "a hand that does not reach lets go" also took two-handed tools | only for one-handed work |
| A white hotel without form | white burns out in the sun | paint it darker, the sun makes it white |

**Tests**: `camtest.js` (speed, turn, jumps, camera inside things), `playtest.js` (played in order), `bodytest.js`, `ink-logic.js` (old and new scenes, wide and tall).
