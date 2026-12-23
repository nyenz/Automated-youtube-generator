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
Story → cast → search the library → places and things → shots → movement and feelings → pass or fail list → answer.

## The library
- **Starter set** (in the player): 16 person types, 30 things, 8 places, 26 movements, 14 gestures, 13 feelings.
- **Your library** (browser, setting `inkLibrary`, and `living-ink-library.json` in the backup folder): new people, things and places are saved by themselves when a form passes, with a picture, search words and "passed".
- The next prompt lists the library and says: reuse before you build.
- A thing that is reused is **copied into the video**. Removing or changing it in the library never changes an old video.
- **Nobody comes back as somebody else by accident:** a person who is only "Old man" gets a face, hair and clothes worked out from the video and the name. Same in the whole video, different in the next.

## Files
| File | What |
|---|---|
| `styles/living-ink/player.html` | the player, one file, no internet. Built in the humankit workshop (`python3 mks.py`), never edited by hand |
| `studio/ink.js` | puts parts together, prompts, reading replies, library |
| `studio/inkui.js` | the two pages, the library window |
| `tools/studio-check/ink.js` | the test (add `mp4` to test the video too) |

## Data in a project
`P.ink = { people, props, places, scenes: { <part>: [scene, ...] }, forms: { K01: { problems, copied, at } }, old: [last 6 versions for Undo], fromLib }`. Other styles never read or write it.

## Known limits
- Lips move while somebody talks, but they do not follow the real voice yet.
- Two people cannot touch each other yet.
- No lying down, fighting or dancing. No animals. No wind.
- Making the MP4 needs 3D graphics (WebGL). A slow laptop takes longer, the result is the same.
