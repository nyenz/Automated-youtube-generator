# Handoff (read this first, in every new chat)

Updated 1 January 2027. If another paper says something different, this one wins.

## Where we are
Nyenz wants a free app, **Nyenz Auto-Edit**, that turns a script and his voice into a beautiful narrated video in the style **Living Ink**. He copies prompts into Sonnet and pastes the answers back. The app does everything else.

On 1 January 2027 the strong model made an 86 second piece of the bunker story by hand: first in grey, then in colour with 60 sounds. He said the grey film is "the lowest minimum level of quality that I expect from this moment on", and of the colour film: "I approve. At least this is better than what we had, so we can implement it and build the app."

**The app itself has not changed yet.** Version 2026.12.28-4 is live and still makes videos the old way. The job now: put what works into the app.

**The hard part, say it honestly:** the film was written by hand in code by a strong model. In the app, Sonnet may only fill in a plan. So every good piece of the film must become something Sonnet can order with a few words, and the app must do the rest.

| Link | What |
|---|---|
| Repo | nyenz/Automated-youtube-generator (public) |
| App | https://nyenz.github.io/Automated-youtube-generator/ |
| The film's code, reusable pieces, mistakes and cures | `docs/next/YARDSTICK.md`, `docs/next/yardstick/` (grey), `docs/next/yardstick/colour/` (colour) |
| Full background | `docs/next/CONTEXT.md` |
| Details of each job | `docs/next/stages/` |
| What was done and what is next | `docs/next/PROGRESS.md` |

## Approved and still open

| Approved: build it into the app | Still open: do not freeze it |
|---|---|
| The whole film is planned first, in one list | The art style. He will not change it, he will **improve** it |
| One camera that travels without cuts | Light ("still on the fence") |
| Verbs, amounts and reactions are really shown | How much detail things have |
| People who reach, walk, look and react | More detail on the things the camera goes near or stays on |
| Real falling, breaking, pouring, crowds | How busy the camera is around big turns |
| A cause shows its effects, in order | The loudness and quality of the sounds (he has not judged them one by one) |
| Ink has a meaning: plan, memory, fear | |
| Sound is planned with the picture, with four amounts | |
| Critics look at every step; he watches the grey film | |
| Detail of things is planned from the start, never added at the end | |

## The rule that lets both go on at the same time
Build three separate layers. A new art style must never force us to build the story part again.
1. **Plan:** a list in words and numbers. Second, what is said, what we see happen, who, where, what the eye must look at, which sounds. Nothing about colour or line.
2. **Film:** plays the plan. People, camera, falling, breaking, crowds, times of every event. It can be shown in plain grey.
3. **Look:** palettes, paint, pen lines, light, focus, detail of things. It only dresses the film. The look of 1 January is **look 1**. A better look becomes look 2 and is switched on, old videos keep look 1.

Test for every change: switch the look off. Story, movement, camera and sound times must be exactly the same.

## The order of work
One step for each chat is best. After each step: test, show him, merge, write in PROGRESS.md.

| Step | What is built | Finished when | Help |
|---|---|---|---|
| 1 Repairs | Floating things, the download that keeps old sound, the ghost lamp | Each fault is shown before and after, old videos look the same | stage 01 |
| 2 Film engine in grey | The film pieces go into the player as a second way next to the old one, for NEW videos only. It reads a plan and plays it | The bunker piece, written only as a plan, looks like the approved grey film | YARDSTICK, `yardstick/`, stages 03, 07, 08 |
| 3 Film moments | About 20 ready moments Sonnet can order with one line: enter a room, hide a thing, a crowd appears, a building breaks, time runs back, a hole grows, a line of trucks, pay and hand over, understand something, a round opening in the ground, rings on a map, fly out of a window | Each plays in a story it was not made for | YARDSTICK |
| 4 Planning | Understand, scene logic, **the list of things with their must-have parts**, one map and journey, plan check. Small prompts, one Next button | Sonnet plans the whole bunker film and a second story on another topic. No important thing is without its must-have parts | stages 04, 05, 06, 06b, "Real things" below |
| 5 Grey film page | He watches with his voice, clicks where it is weak, gets a small repair prompt. Hard moments in 2 or 3 versions | He can reach a good grey film without us | stages 02, 03, 08b, 09, 09b |
| 6 Sound | Times and distance come from the film, makers and amounts stay as they are | See "Sound" below | `yardstick/colour/sound.py`, SOUND-GUIDE part H |
| 7 Brains | Small critics on his laptop, middle one is the default, he can choose | He picks a brain and it finds planted faults | stage 08c |
| 8 Real things | Starter things, the asset desk, building and the critic, improve again and again | The truck, the digger, the desk and two things of a second story pass the "no" list, and he says they look real | stages 10, 11, "Real things" below |
| 9 Colour | Look 1 dresses the approved grey film | The bunker piece in the app looks like the colour film | `yardstick/colour/`, stages 12 to 14 |
| 10 Shorts and download | Own plan for shorts, only changed parts are drawn again | Measured times before and after | stages 15, 16 |
| 11 Full test | Two whole stories, one he never saw us build | He says yes | stage 17 |

The **look track** (next section) can start at any time after step 2, because it lives in its own layer.

Beware in step 2 and 3: it is easy to make a film engine that can only play the bunker. Always test with a second, very different story.

## Sound: what he wants
He must always be able to choose how many sounds he gets. "Sometimes I may choose low, sometimes I may choose high."

| Choice | What plays |
|---|---|
| Very low | Only the main sounds |
| Low | All steps, doors and hits |
| Medium | Also the background (birds, wind, people, motors) |
| High | Also small details (clock, cups, cloth) |

- **The planner only plans:** what sounds, when, and how important (1 main, 2 action, 3 background, 4 detail). It never makes a sound. He approved this.
- The full plan is always kept. The choice only decides which ones play, so he can change it at any time without a new prompt.
- The five steps stay: plan, choose makers, make, compare and pick, loudness.
- New from the film: **exact times** (the film knows when a foot lands or a stone falls) and **loudness from distance** (a truck gets louder as it comes near).
- Sounds give way while he speaks. Details 14 to 20 dB under the voice, big events 2 to 6 dB under it.
- The movement sounds and the film's own sounds must obey the same four choices. Never two systems.

## Real things, never fake ones
His words: detail must be improved for each thing, "and not only improve, but even during the planning", so that he does not get fake trucks. In the bunker film the truck is a box with wheels. That is a fault, not a style.

Detail is decided at four moments, and a thing cannot skip one:

| When | What happens | Who |
|---|---|---|
| 1 Planning (step 4) | **The list of things.** Every thing the story needs, with its role, its real type and year, its real size, what it does, and its **must-have parts** | Sonnet, prompt T1, with research |
| 2 Grey film (step 5) | The app measures how near the camera comes, how long, and if it is sharp. The detail step is the higher of the two: what the story says or what the camera sees | The app |
| 3 Building (step 8) | One important thing at a time: form, size, working parts, edges, signs of use. Then the critic looks at a picture of it | Sonnet, prompts A1 and A2 |
| 4 In the scene (step 8 and 9) | All important things together, at the real camera distance. He sees them and can send any of them back | The app and Nyenz |

**Must-have parts** are the parts without which the thing looks fake. Example, a dump truck of the 1950s: cab with a curved roof, split or single windscreen, doors with handles and a gap around them, mirrors, grille, two lamps with glass, bumper, mudguards over the wheels, tyres with a rim, hub and pattern, a frame under it, fuel tank, steps, a tipping body with ribs and a tail gate, exhaust, number plate, mud low down.

**The app says no by itself** (it does not ask a brain) when:
- a must-have part is missing. The thing cannot be marked Good
- an important thing is only a few plain boxes or balls. There is a lowest number of parts for each detail step, not only a highest
- a large plain area without any part, edge, seam or wear faces the camera when it is near
- a thing that should work cannot: wheels that do not touch the ground or turn, a door without hinge side, nothing for the hand to hold
- the camera comes nearer than the thing was built for. Then it goes back to building, or the camera keeps away

**Improving never stops at the first try.** Each round shows before and after. A round counts only if it is better and nothing got worse. He can press Improve on any thing at any time, or tick several.

**The best version is kept** in the library with its detail step, so the next film starts from a good truck and not from zero. Variations (colour, load, age) come from it. Old videos keep their own version.

**Starter things:** Sonnet is weak at building complicated things from nothing. So the strong model first builds the common ones very well (truck, car, digger, desk, lamp, phone, door, house, tree and so on) and Sonnet changes them to fit the story. He sees the list and the first three before the rest is made.

Far and blurred things stay simple on purpose. Detail everywhere makes the picture restless and slow.

## The look: what he is not happy with yet
His words: the doubts about the light are "due to the style and the detailing of assets", and "the level of detail concentration on some assets based on how the camera is moving".

Ideas to work from. Show him 2 or 3 finished pictures side by side, he picks. Never sliders.
- **Detail follows the camera.** The plan already knows for every thing how near the camera comes, for how long, and if it is in focus. Turn that into a detail step for each thing (see Real things). The letter, the desk, hands, faces, Randy's truck and the loader are top; far hills are simple shapes.
- **Things that are too simple now:** truck cabs are plain boxes, stones are balls, the loader and diggers are blocks, houses have no life, the lawn is empty for long moments, steps of the pit look like planks, the concrete wall is flat.
- **Top things need:** soft edges, real parts (door handles, mirrors, bolts, glass with a reflection, tyre pattern), signs of use, and something small that tells who uses it.
- **Light:** one clear direction, a shaped light on faces, warm light bouncing from the ground, brighter main person, darker and simpler surroundings.
- Research how the real thing is built first. Real photos for form, never copy a picture.

## How to work with him
- Short answers in simple English. He often does not read long ones. He talks by voice, so read for the meaning.
- You do commit, pull request, merge and live check yourself. He said "Always just merge now".
- No update may ever break the app or lose a project. Old videos play exactly as before.
- Quality first, speed after, and then the same picture faster.
- Ask before you add something he did not ask for. Never ask for passwords or keys in chat.
- On long jobs a progress picture about every 5 minutes.
- Say honestly what you did not test. You cannot hear; he judges sound. You see still pictures; he judges movement.
- His planning engine and light engine packs are private. Never put them in the public repo.
- His notes doc https://claude.ai/artifact/PeiHaH3HdeKAoGVgj1iNWj is changed only when he says so. Ask at the end.
- The handoff page https://claude.ai/artifact/NEqWh2ZduawC17Qz7iravs is made from these papers with `python3 docs/next/make-page.py`. Keep both the same.

## How to save tokens
1. Read this file and the top entry of PROGRESS.md. Then only the stage file of today's step. Open CONTEXT.md only at the section you need.
2. Never print whole files. `film.js`, `story.js` and `app.js` have very long lines: search, and cut the output (`cut -c1-300`).
3. Look at small sheets of pictures (`look.js`), not at single big ones. Check first, render long films once.
4. Repair several faults in one go, then look once.
5. One step, one chat. When a step is merged, tell him to open a new chat and paste the same start prompt.

## The workspace
A new chat starts empty. All of this was tested from a clean copy of the repo on 1 January 2027.
- **The player:** `cd player-src && python3 mks.py` builds exactly the live player. Copy it to `styles/living-ink/player.html`, raise the version in `index.html` and `sw.js`.
- **The colour film:** the first lines of `docs/next/yardstick/colour/build.sh` say how. It takes the people out of the player by itself.
- **The grey film:** `docs/next/yardstick/build.sh`.
- **His voice and the word times** are not in the public repo. They are in `living-ink-pack.zip`, which he can attach. Needed for step 2, 6 and 9.
- Drawing without a graphics card: about 1 picture a second at 1280 x 720 in colour, 3 to 4 in grey.
- Pull request: `gh api repos/nyenz/Automated-youtube-generator/pulls -f title=... -f head=BRANCH -f base=main -f body=... --jq .number`, then `gh api -X PUT repos/nyenz/Automated-youtube-generator/pulls/N/merge -f merge_method=squash`.

## Small things still waiting
- Join an answer of Sonnet that was cut off.
- Different openings for different topics. "You are tasked with..." is one example, not the rule.
- Click on a bad moment while watching to report it.
- The Refresh button offers itself when the app is stuck.
- Small actions get their own sounds.
- The film form asked for repairs two or three times before it was good. The new plan must need fewer.
- Other styles (Gilded and older) stay as they are for now.
