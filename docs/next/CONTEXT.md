# Background (read HANDOFF.md first; open only the section you need)

> **Lowest allowed quality:** the grey bunker film. Read `YARDSTICK.md` before building or judging any film.

Written 29 Dec 2026 for the next model. State of the app: version 2026.12.28-4.

## 1. The goal in one line
A free app that turns a script and a voice into a narrated video in the style **Living Ink**, so well planned and so beautiful that people watch to the end, although the pictures are planned by a **weaker model (Sonnet)** through copy and paste.

## 2. The owner
Nyenz is a beginner who builds with AI. Simple English, short answers. You do all the git work and merge by yourself. He watches and decides. His standing rules:
- No update may ever break the app or lose a project.
- Never ask for passwords or keys in chat.
- No outside service the app depends on. Free code is copied into the app.
- Failures are shown, never hidden. Say honestly what you did not test.
- Ask before you add something he did not ask for.
- **Quality comes first.** Said on 1 Jan 2027: "Before you work on efficiency, I want the highest quality possible." First make it as good as it can be, show him, and only then make it faster, with the SAME picture. Never lower detail, picture size, checks or rounds to save time or replies without asking him.
- Colours and looks: show 2 or 3 finished ones, he picks.
- No browser default styles, no underlined words, no pop-up cut off.
- Research how the real thing works first, then build it with logic. No guesses.
- On long jobs send a progress picture about every 5 minutes.

## 3. How it works today
1. Script and voice go in. The app knows the time of every word and cuts the story into parts.
2. For about 6 parts at a time the app writes ONE big prompt: how the form works, rules, lists, ready scenes, the whole script.
3. Sonnet answers with a JSON form: people, props, places, scenes with `cast` (what people do) and `beats` (what matters now). It writes no code and no camera.
4. The player (three.js in one HTML file) plays the form: bodies with bones, clothes, faces, one flowing camera, ink that turns into colour.
5. Checks, repair prompt, sound, MP4, upload.

What is good and must stay: bodies and clothes, the ink look, the form without code, one flowing camera that tries many places, the library, sound, export, Undo, pairs of long and short.

## 4. Why the last video was "2 out of 10"
He made a 9:45 minute video of the bunker story ("you" must hide the US Congress from a nuclear bomb, under a luxury hotel). The script is strong. The pictures did not understand it.

**The five causes**
1. Sonnet never plans the WHOLE film. It gets six parts at a time, so there is no journey.
2. One prompt has to do everything, so a weaker model gives generic answers.
3. There is no grey film. Mistakes are found only after full colour.
4. Camera, focus, haze, light and ink each work alone and fight each other.
5. The checks test rules in the form, not the picture. "No error" is not "good".

**Said and shown (bunker video)**

| Time | The voice says | We showed | It should be |
|---|---|---|---|
| 0:03 | You cannot tell your wife | A flat yellow face, the wife comes in, he hides nothing | He hides the letter while she comes in |
| 0:12 | Washington is the target | A hat on a model, a wall chart | The real city, a line, rings of the blast |
| 0:21 | the same | His head pressed into the target | The target itself |
| 0:27 | Famous hotel full of golfers | 2 guests | A busy lawn, cars, waiters, golfers |
| 0:50 | A hole so enormous that the town cannot miss it | 3 men, small holes | Giant pit, machines, a crew, people staring; the boss stands above with the plan |
| 1:04 | The trucks do not stop coming | Two parked trucks, camera drifts to a bin | A line of trucks down the mountain, dust, one passes the lens |
| 1:14 | He overloads and just pays the fines | A small, dark handshake (good idea) | Wheels sink, a fine, he pays without looking |
| 1:20 | He works out by himself what this is | Calm face at a wall | Wall, sky, wall again, his face changes |
| 1:36 | | A plant in a corner fills the picture | Never |
| 1:47 | A shiny new elevator | An elevator alone outside | Inside the new wing |
| 2:10 | The father is horrified | He sits calmly while plates float | He stands up, the fork drops, the boys freeze |
| 2:18 | | A sheet of paper floats | It lies on the desk |
| 3:05 | Doctors hold their conventions | 2 people | A full hall, nobody looks at the wall |
| 3:25 | 18 dormitories, hospital, 400 seats | One small room | One flight through a cut-open mountain |
| 3:53 | | A black body covers the picture | Never |
| 5:12 | Thirty people came to the movie | One man | Empty rows, a few scared faces |
| 5:27 | Bus against missile | Toys on a desk (good idea) | The toys become a map with two racing lines |
| 8:35 | No bed for his child. THE HEART | A pale, empty drawing for 15 s | Rows of beds, then a small girl without one |
| 9:37 | He cannot close the door on his child | Two separate pictures | Both in one picture, the door between them |

Good moments to learn from: ink turning into colour at 0:01, the small bed on the plan at 0:43, the building site from above at 0:53, the orange desk with the rocket at 5:30. **Each has one single clear idea.** The weak ones are only "a person in a room".

**Also seen:** the first 14 s have about six camera moves and no rest; the camera jumps at 0:06 into a second office that looks like the first, which feels like going through a wall; the same flowered wall and purple rooms again and again; everybody stands with straight arms; nobody reacts; the bomb is never frightening; no feeling of size.

**A mistake of the model before you:** it called the app finished too early and counted people inside things as "small ideas". Do not repeat that.

## 5. What we learned from the China grey film (his planning engine)
35 seconds, grey dolls, 11 moments, no cut, and it holds the viewer better than our coloured film:
- One object carries the story (a badly tied knot). It is there at the start, in the middle and at the end.
- Every moment answers one question and opens the next.
- Very near, then huge, then near: knot, palace, knot.
- Every camera move has a written reason. It goes through a small round opening, never just through a wall.
- All places stand on one real map.
- One colour with a meaning (orange = the rope).
- Somebody DOES something exactly on the word: the curtain opens on his name.
- We know more than the guards do. That is suspense.
- True facts were looked up first.

## 6. The new way of working

| Step | Who | For what | Critic question |
|---|---|---|---|
| 0 Script check | Sonnet, before the voice | whole script | Can I see it? Is a question open? |
| 1 Understand | Sonnet | whole film | Is it true? What is the heart? |
| 2 Scene logic | Sonnet | whole film | Would it look like this in real life? |
| 3 Journey | Sonnet + app | whole film | Would I stop watching here? |
| 3b Plan check | app, then Sonnet | red and yellow moments | Clear, active, new, right size, joined? |
| 4 Staging and acting | Sonnet, app places it | chapter | Does something happen, and do people react? |
| 5 Machine checks | app | chapter | Does anything float, go through, hide the main thing? |
| 5b Movement check | app, then a brain | every action | Is this body natural? Does anything slide, bend wrongly, go through? |
| 6 Grey sheet | Sonnet looks | chapter | Do I understand it without words? |
| 6b Continuity and flow | app, then Sonnet | chapter and film | Does anything change without a reason? Why did the camera move? |
| 7 Grey film with voice | **Nyenz** | chapter | Does it hold me? |
| 8 Assets and people | Sonnet, one at a time | film | Is the near thing rich enough? |
| 8b Asset and character check | Sonnet looks at pictures | one thing or the cast | What is this? Who is this? |
| 9 Light, colour, ink | app + Sonnet | film | Would I hang this on a wall? |
| 10 Colour sheet | Sonnet looks | 2 to 3 chapters | Where does my eye go? |
| 10b Director's review | Sonnet, new chat | whole film | Is this one strong film? Where is it cheap? |
| 11 Short | the same, own plan | short | Does the first second catch me? |

Rules for this way: small questions; only the rules this job needs; answers are corrections, not whole forms; what is approved is locked; machine first, Sonnet second, Nyenz last; only changed moments are drawn again. Rough guess: 25 to 30 short replies for 10 minutes, plus assets. Measure the real number.

**Limits of Sonnet:** it sees still pictures, not movement. So camera speed, walking and hands are judged by the app and by Nyenz. If Sonnet has no web access, facts are marked "guess".

## 6b. How every critic works
1. **Maker and critic are two chats.** Who made it defends it. The critic gets a new chat and sees only the result, the words and the goal. It may be another model (the app can already use Gemini to judge pictures); nothing may DEPEND on that.
2. **Guess first, read later.** It says what it sees before it reads what it should be. This is the most honest test we have.
3. **Marks with a meaning**, the same everywhere, 0 to 2: clear, active, new, true in size and amount, joined. For things: form, size, use, edges, signs of use. For beauty: eye goes to the main thing, light, depth, colour, face. "Good" without a reason does not count.
4. **Worst first, few corrections.** At most 8 for a chapter, 5 for a thing. Each names the fault, the place and the smallest change.
5. **Three ideas** for a weak moment, then choose. The first idea is usually the generic one.
6. **Before and after, side by side.** The new one must be better in the marks AND not worse anywhere else. If not, the old one stays.
7. **Go on while it really gets better.** A round counts only if the marks rise and no new fault appears. Stop when a round brings nothing, or after 4 rounds; then Nyenz sees the best version and what is still weak, and decides. So no endless loop, but also no stopping too early.
8. **The machine goes first.** Never ask a language model what can be measured.
9. **Test the critic too:** give it work with known faults and one good piece. Count what it finds and what it invents.
10. **Remember:** a fault that comes back in two videos becomes a rule, a check or a better starter thing, and is written into `player-src/human_guide.md`. So the app gets better with every video.

## 6c. Which brain does what
Nyenz chooses the brain. **Default: the middle brain on his laptop (Qwen 3.5 2B), which he already has** through his Nyenz Automation Agent. He can also download the smartest one (4B) or use Gemini, Gemma or Sonnet.

| Job | Best done by |
|---|---|
| Positions, touching, bending, speed, memory | The app itself. Never a brain |
| Small questions about one picture | Laptop brain (middle is the default) |
| Is this movement natural? | Gemini (can take a short film), smartest laptop brain, or Sonnet |
| Picture sheets, things, faces | Gemini, Gemma or Sonnet |
| Story, plan, repairs, building things, beauty, whole film | Sonnet or stronger |

Small brains are helpers that find faults. They do not write the plan: that would lower the quality. An exam with known answers shows what each brain can really do on his laptop (stage 08c). Without any brain the app works by copy and paste as before.

His laptop: Intel i7-1165G7, 16 GB memory, Intel Iris Xe graphics that share the memory. So never draw the video and run a brain at the same time.

## 7. Laws for story pictures
1. Show the VERB, not the noun. "Keeps coming" must move. "Works out" must change a face.
2. Show the AMOUNT. Enormous, hundred, whole town, crew: count people and metres.
3. Who really does this job? A boss orders, workers dig, a crowd watches.
4. Every thought: he sees, he stops, he reacts.
5. Every picture shows something new. If you cannot say what, delete it.
6. A question is always open.
7. If the voice is too fast: one strong example, or go into a map, plan, memory, television, and come out the same way.
8. After something big: silence and stillness ("Nobody calls": two seconds nothing moves).
9. The same room or angle returns only if something changed.
10. Continuity of clothes, things and doors.

## 7b. One world that remembers
A real film set has a person who only watches that nothing changes by accident. The app needs the same. **State carries over; only a cause changes it.**

| What | Must stay true |
|---|---|
| Person | Face, height, clothes, hair, wounds, what is in which hand, tired or fresh, what he already knows |
| Thing | Size, colour, place, open or closed, whole or broken, how full, who had it last |
| Place | Where doors and windows are, what is outside them, what was moved |
| Time | Time of day, weather, how long a way takes, the year |
| Light | From where, which colour, which lamp is on |
| Camera | We know where we are; left stays left when two people talk; near and far make sense |
| Cause | Nobody reacts before he sees or hears it. Nothing happens without somebody or something that does it |

**What "professional" means, checked in every scene:** a reason to exist; one main thing; people who are busy with something of their own; the right number of people and things; real size; a light with a source; near, middle and far; clean edges, nothing cut off by accident; nothing through anything; a start and an end that join to the neighbours.

## 8. The camera, and what an angle means

| Angle | Meaning |
|---|---|
| Low, looking up | Power, danger |
| High, looking down | Small, lost, or: we understand the whole |
| Over the shoulder | We go with him |
| Through his eyes | Only he sees it (rare, 2 to 4 s) |
| Big dark thing near the lens | Hidden, watched, danger |
| Tiny person, much empty space | Alone |
| Push in slowly | It gets important |
| Pull back | Now we understand, or he is alone |
| Side view, running along | Speed, travel |

It moves for a reason, starts and stops softly, arrives before the word, then rests. Few moves. Almost no cuts.

## 9. What beautiful means here
From his PDF with 49 film pictures and 18 pictures he sent (films, painted 3D films). **Learn the rules, never copy a picture, a character or a film.**
- One main light with a clear direction. In many of the rooms and night pictures 50 to 90 % is very dark and only 0 to 5 % very bright. But bright day pictures are also wanted: there faces need a clear shadow side.
- Shadows have a colour (violet, blue, deep red), almost never grey.
- Light on faces has a clear shape with a clean edge.
- **As many colours as you like, but only one thing wins.** He rejected "2 or 3 colours only". A neon street with five colours works because the hero is a dark shape in front of bright fog, and the road and cars point at him.
- Three layers: something near, the action, something far and paler.
- Detail where the eye rests, loose and painted elsewhere.
- Used things: dust, papers, wear. No two alike.
- A big thing near and a small person far. A long shadow that leads the eye. A tiny action that fills the screen (sugar in coffee). Dust and a strong bag make running felt.
- Calm pictures and rich pictures take turns.
- Our style stays ink on paper: too much black hides the lines.
- He wants more life in the colours, crisp faces, and a clearly sharp main thing.

## 10. Map of the code

| What | Where |
|---|---|
| App screens, stages, download | `index.html`, `studio/app.js` |
| Living Ink: prompts (HOW, STEPS, RULES, RECIPES, I.prompt, I.fixPrompt), reading answers (I.take), library, improve a thing | `studio/ink.js` |
| Living Ink pages | `studio/inkui.js` |
| MP4 | `studio/export.js` |
| Sound | `studio/sound.js`, `soundui.js`, `foley.js`, `sfxdesign.js` |
| Projects in the browser | `studio/store.js` |
| **The player, source** | `player-src/`, built with `cd player-src && python3 mks.py` |
| The player, built. **Never edit by hand** | `styles/living-ink/player.html` |
| Film from the form, light, ink bleed | `player-src/story.js` |
| Camera, beats, focus | `player-src/flow.js` |
| Picture finish: blur, haze, colours | `player-src/cine.js` |
| Actions, hands | `player-src/acts.js`, `bodies.js`, `logic.js` |
| Repairs by the machine | `player-src/repair.js` |
| Checks | `player-src/check.js`, `tools/studio-check/` |
| Things, rooms, buildings | `props2.js`, `places2.js`, `dress.js` |
| People | `person.js`, `figure.js`, `life.js`, `moves.js` |
| Everything learned about people and film | `player-src/human_guide.md` |

- All player files share one space for names. A new name must not exist already. Search first.
- The app talks to the player with messages: load, check, frame, bitmap, card, thing, lists, sounds (end of `player-src/page.js`).
- Raise the version in `index.html` AND `sw.js` with every change.
- `gh pr create` did not work in the last workspace; this did: `gh api repos/nyenz/Automated-youtube-generator/pulls -f title=... -f head=BRANCH -f base=main -f body=... --jq .number` and `gh api -X PUT repos/.../pulls/N/merge -f merge_method=squash`.
- Old projects must play exactly as before. `tools/studio-check/old-recipes.json` tests that.
- Drawing without a graphics card is slow (about 1 to 2 pictures a second). Look at few, well chosen pictures.
- The restaurant film (`player-src/films/dinner.json`) is the lowest quality allowed.

## 11. How to work in every stage
1. One stage, one new chat, one branch.
2. First SHOW the fault (test or picture), then repair, then show it is gone.
3. Look at your own pictures from all sides and criticise harshly, twice.
4. Do not add features outside the stage. Write ideas at the end of `docs/next/PROGRESS.md`.
5. Finish with: tests, version, merge, live check, one entry in `docs/next/PROGRESS.md` (what, why, tested, not tested, next).
6. If you are stuck after three tries, stop and say what you tried. Do not weaken a check to get through.
