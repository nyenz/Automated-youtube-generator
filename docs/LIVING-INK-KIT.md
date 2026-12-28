# Living Ink: starter kit for any model

The app writes this kit into every prompt by itself (`studio/ink.js`: HOW, STEPS, RULES, RECIPES). This page is for people and for a new chat that works on the app.

## How it works
| Step | Who | Where |
|---|---|---|
| Script, voice, parts | the app | stage 2 |
| **The film form** (who, where, what, which camera) | the model, one prompt for about 6 parts | stage 3 |
| Play it, look at every shot, list the faults | the app | stage 3 |
| Repair | the model, with a repair prompt that holds the faults | stage 3 |
| Pictures of every shot, change one part | you | stage 4 |
| Sound, watch, MP4, upload | the app | stages 5 to 7 |

The model never writes code. It fills in JSON. A wrong word gives "Write "walk"", not a broken video.

## The order of work for the model
Story → cast → search the library → places and things → shots → movement and feelings → **logic: does it make sense to a stranger?** → pass or fail list → answer.

## New words in the form (23 Dec 2026)
| Word | Where | What it does |
|---|---|---|
| `mood` | scene | light, contrast and colour for a feeling: plain, warm, hope, sad, cold, tense, danger, mystery, memory |
| `"shots": "auto"` | scene | the machine chooses the shots: where are we, who speaks, how does the other one take it |
| `"at": "same"` | cast | where this person was at the end of the last scene here, with the same chair and thing in the hand |
| `enter` | cast | comes in through the door at that second (room, kitchen, restaurant) |
| `leave` | do | goes out through the door |
| `find` | do | stops, looks both ways, sees the person, goes there |
| `to` | do | [x, z], a person (stops at talking distance) or a thing. The way goes round everything |
| `sit` | do | true, chair, stool, bench, sofa, bed. The body fits the seat |
| `pull` | do | pulls the chair out with a hand on its back |
| `seats` | do | a kind host: `"seats": "ada"`. He gets up, goes behind her chair, pulls it out with both hands, she sits down, he pushes her in. She needs no `sit` of her own. Takes about 16 s |
| `"sit": "own"` | do | goes back to the chair he had before and draws it in |
| `chair` | do | the id of a chair (`left chair`, `right chair` in the restaurant) |
| `over` | shot | over the shoulder of this person we see `on`. When `on` walks, the camera waits where he will arrive |
| `door` | shot | `out`: outside behind the person, shoes and hand on the door. `in`: inside, light falls in (restaurant) |
| `past` | do, with `find` | whom the eyes meet first. Left out: the machine takes the guests |
| `light` | scene | `lamp` or `window`. Left out: in the evening and at night the lamp nearest to the people, by day the windows |
| `out: "ink"` | scene | the colour runs back into the drawing at the end |
| `eyes` | shot | we see `on` through the eyes of this person; `sweep` = degrees the look comes from the side |
| `cut` | do | a long walk or sitting down is finished in the next cut. Without the word the machine does this by itself when time is short |
| `energy` | cast | small, normal, big |

All rules with reasons and sources: `docs/CINEMATOGRAPHY.md`.

## The library
- **Starter set** (in the player): 16 person types, 30 things, 8 places, 26 movements, 14 acts with a target (dig, give, carry, push...), 14 gestures, 13 feelings.
- **Your library** (browser, setting `inkLibrary`, and `living-ink-library.json` in the backup folder): new people, things and places are saved by themselves when a form passes, with a picture, search words and "passed".
- The next prompt lists the library and says: reuse before you build.
- A thing that is reused is **copied into the video**. Removing or changing it in the library never changes an old video.
- **Nobody comes back as somebody else by accident:** a person who is only "Old man" gets a face, hair and clothes worked out from the video and the name. Same in the whole video, different in the next.

## Any story (28 Dec 2026)
- `look.wear`: a name from the list ("police", "1950s suit") or an own mix {like, cut, top, bottom, shirt, tie, trim, pattern, belt, badge, long, hat, items}. `"same": "id"` = the same person in other clothes.
- `acts`: a new action as a recipe (path of the hand, every, tool, other hand). `places`: a new `room` or `land` in one line. `"start": "lie"`.
- `plan`: the model writes one line for every scene before the scenes. The app shows nothing of it, it only makes the pictures better.
- The player mends forms (`repair.js`: repairForm, mendShots). Levels: FIX = cannot be played, asks for a repair. LOOK = small idea, never blocks. DONE = mended by itself.

## The flowing way (28 Dec 2026, version 16)
- `beats` replace `shots`: {at, main, size, also, do, over, eyes, height, intro, focus, light, cut}. The player finds the camera (`flow.js` in the workshop). Old scenes with `shots` play as before.
- `dress`: groups of small things. `building`: a great house from one line. `situation`: written first by the model, kept for the next prompts.
- New scenes get `flow: true` in `I.take`. The rules behind it: section Q of the human guide.

## Files
| File | What |
|---|---|
| `styles/living-ink/player.html` | the player, one file, no internet. Built in the humankit workshop (`python3 mks.py`), never edited by hand |
| `studio/ink.js` | puts parts together, prompts, reading replies, library |
| `studio/inkui.js` | the two pages, the library window |
| `tools/studio-check/ink-logic.js` | the logic of the player |
| `tools/studio-check/ink.js` | the test (add `mp4` to test the video too) |

## Data in a project
`P.ink = { people, props, places, scenes: { <part>: [scene, ...] }, forms: { K01: { problems, copied, at } }, old: [last 6 versions for Undo], fromLib }`. Other styles never read or write it.

## Known limits
- Lips move while somebody talks, but they do not follow the real voice yet.
- Two people cannot touch each other yet.
- Two people who walk at the same time may cross each other's way: one of them walks beside the other; crossing in a narrow place can still happen.
- Very long hair (below the shoulder blades) is not made yet.
- No fighting, climbing, swimming or dancing. No animals. No wind.
- Making the MP4 needs 3D graphics (WebGL). A slow laptop takes longer, the result is the same.

## Make one thing or one person look more real (23 Dec 2026)
Where: **Check the pictures** -> Improve things, or **Watch & improve** -> Things and people in S01. In Gilded: open an asset or a person in Results -> Improve, or Watch & improve -> Assets and people.

1. The app shows the thing from two sides and names its weak points (one colour, razor edges, no small details, too few pieces).
2. Pick what to improve, write a wish if you like, copy the prompt (about 5,000 characters in Living Ink), paste the reply.
3. The app refuses: a reply for another thing, a changed size, pieces that hang in the air, no change at all. The repair prompt names the fault.
4. Before and after stand side by side. Nothing changes until "Use the new one". Undo brings the old one back.

New shapes for things: `turned` (round on a lathe), `plate` (cut outline), `round` (soft edge on a box), `repeat` + `step`, `ring`. Stay under 150 pieces counted with every repeat.
A better starter thing goes into the library: a NEW video starts with it, a video that already has scenes is never changed.
Test: `node tools/studio-check/better.js /tmp/sc`.
