# Nyenz Auto-Edit

A free app that makes narrated videos in the **Gilded Kasumi** style (Japanese woodblock print rebuilt as an Art Deco paper diorama). You pick a style, paste the script and drop the narration audio; the app does the timing, the parts, the prompts for Sonnet, the joining, the checks and the export.

## Install it (once)
1. Open **https://nyenz.github.io/Automated-youtube-generator/** in **Chrome or Edge**.
2. Click **Install app** at the top right (or the install icon at the right end of the address bar).
3. It now has its own window and icon on your desktop and Start menu. It **updates itself** every time it opens.
4. Click **Pick a backup folder** at the top right and choose a folder on your PC. Every video is also saved there, so nothing is lost even if the browser is cleared.

## Two finished styles
- **Gilded** (main): the rulebook file, drawn in paper and gold. The model writes the scenes.
- **Living Ink** (new): ink drawings that turn into warm colour, with people who have real bones, faces, clothes and feelings. The model writes **no code**: it fills in one form for about six parts (about 12,000 characters instead of 330,000). The app plays the form, checks every shot, writes the repair prompt, and keeps new people, things and places in a library that the next video uses first. See `docs/LIVING-INK-KIT.md` and `docs/CINEMATOGRAPHY.md`.

## The stages
Little scrolling: every stage fits one screen (1366 x 720 and up). Long lists (prompts, results, parts, sound effects) are tables with tabs and scroll inside their own box; detail sits behind tabs or a How it works fold. Pop-up messages show top right so they never cover the Next button.

1. **Style** – pick a style and watch its demo. Gilded is the main style; the older styles are kept aside.
2. **Script & audio** – Short (9:16) or Long (16:9), paste the script, drop the audio, press **Listen and split into parts**. Whisper times every word (free, in the browser), the words are matched to your script and the narration is split into parts of 12–25 s at long pauses, as the Gilded rulebook says.
3. **Prompts** – Copy prompt puts the whole project file inside the prompt (one paste, nothing to attach; Settings can turn it off). numbered jobs (P01 the plan, then assets and people, then one scene per part). Copy the prompt, open a NEW Sonnet chat, attach the project file (its number, e.g. F03, is in the file name and in the prompt), paste, then paste the reply back. **One prompt** is the default: one strict prompt per job, the model must answer with ONE code block and nothing else, with a REPLY line first (e.g. `<!-- REPLY P05 scene-2 -->`) so a reply pasted in the wrong place is caught. A reply that passes is used at once. A bad reply gets a numbered problem report (what was found, each problem with its fix, what to do next), a "Copy fix message" to send in the same chat, and "Save it in P04" when it belongs to another job. **Compare** modes (two chats, or one chat with two versions) are still there.
4. **Results** (one prompt) / **Pick the best** (compare) – the list of every reply, numbered like its prompt. Preview opens ONE result on its own page (pictures, checks, problems) with back and previous / next. In compare mode the app draws A and B side by side and Gemini or Sonnet judges; you can always overrule it.
5. **Sound** – optional music that drops under the voice (levels, drop amount and speeds), and sound effects on whips and big hits (or from a Sonnet prompt). Sounds come from your own folder first, then **made by code** (19 sounds such as explosion, ice crack, wave, heartbeat; each at most 5 layers, shaped with Size, Distance, Room, Length, Brightness and Take in the **Code sounds** window, and checked with numbers: rules in `docs/SOUND-GUIDE.md`), then Freesound (free key, CC0 only); Redo takes the next best one. **Sound design** makes targeted sounds for the finished video: a sound plan prompt (when, what, how it moves, where), design prompts where Sonnet researches how each thing sounds and splits it into up to 5 layers, and the app builds them with physics (Doppler, distance, air, echo). Every design goes into the **sound library** for all videos (docs/SOUND-GUIDE.md part B). The mix is brought to about -14 LUFS.
6. **Thumbnails** – a Sonnet prompt writes three detailed designs that fit the story and the format; make them in an image AI, add the pictures, pick a favourite.
7. **Watch & export** – the joined video plays with all the sound; Improve this moment builds an IMPROVE prompt for that part and time; Make the MP4 (1080 x 1920 or 1920 x 1080, 30 fps) and the upload package prompt.

Settings (top right): the Gemini key, the Freesound key and calm mode. Keys stay only in this browser.

The plan for the whole redesign is in the notes doc. The Gilded Kasumi project file is in `styles/gilded-kasumi/project.html`, exactly as it was given (never edit it). The app keeps the worked example (part 1) switched off in new videos (`data-example-part`) and adds each reply as its own script block.

## For a new chat (handoff)
- **The next build (Living Ink, new way of planning):** start at `docs/next/CONTEXT.md`, stage prompts in `docs/next/stages/`, page with copy buttons in `docs/next/index.html`. The source of the player is in `player-src/` (`python3 mks.py`).
- New app: `index.html` + `studio/`: `app.js` (all screens), `audio.js` (timing and parts), `gk.js` (the project file: plan, blocks, locked frame, reading replies), `jobs.js` (jobs, prompts, A/B), `critic.js` (checks, pictures, Gemini), `sound.js` (music, ducking, effects, mix), `forge.js` (sound effects made by code, see `docs/SOUND-GUIDE.md`), `sfxdesign.js` (sound design by prompt, physics renderer, sound library), `scriptw.js` (writing the narration script by prompt, docs/SCRIPT-GUIDE.md), `export.js` (MP4), `store.js` (saving, backup folder, versions), `styles.js`, `studio.css`. `sw.js` + `manifest.webmanifest` make it installable. Whisper comes from `app/timing.js` + `app/asr-worker.js`.
- Living Ink: `studio/ink.js` (film, prompts, replies, library), `studio/inkui.js` (its two pages), `styles/living-ink/player.html` (the player; built, never edited by hand). Everything it adds is behind `INK.on(P)`, so other styles do not notice it.
- Checks: `tools/studio-check/` (run before every merge; every line must PASS). Bump the version in `index.html` and `sw.js` with every change so installed apps update at once.
- Old app (kept aside, untouched, with its own saved projects): `legacy.html`.
- Rules: Nyenz's design rules (no browser defaults, no underlines, sidebars and tabs, light strips, feedback on everything); no update may break the app or lose data (projects live in IndexedDB + the backup folder; a version is kept before every big change).

---

# The old app (kept aside)

The old app is still here: **https://nyenz.github.io/Automated-youtube-generator/legacy.html**. Its projects are where they were.

## How it works

| Step | Who does it | Cost |
|---|---|---|
| 1. Project: topic, type, length, **visual style**, mascot, voice | you | free |
| 2. Topic ideas from what's trending (Wikipedia, YouTube, Hacker News) | Claude or any chat | free |
| 3. Script: research, fact-check, human tone, ready for TTS | **Claude** (your subscription) | — |
| 4. Voice: Google AI Studio text-to-speech, upload the audio here | Google AI Studio | free |
| 5. Timing: the app finds when every word is spoken (Whisper in your browser) | the app | free |
| 6. Plan: every asset and every shot | Claude (best) or any chat | free |
| 7. Assets: one prompt ("ticket") per chat, several chats at once | Qwen / DeepSeek / free Claude | free |
| 8. Shots: fill-in forms (camera, focus, light, moves, sound) | any chat | free |
| 9. Watch & fix: click a bad shot, copy the fix prompt, paste the answer back | any chat | free |
| 10. Export: frame-perfect MP4 (1080 × 1920, or 1920 × 1080 for long videos) with narration, sound effects and captions | the app | free |
| 11. Publish: thumbnail from your video + title, description, tags, chapters | the app + Claude | free |

## Visual styles
Pick the style on the Project page. New projects start in **Facet**; older projects keep their style.
- **Facet** (default): people are a short description (`F.person`) drawn in fixed exaggerated proportions; props and sets are drawn with big lit facets (`F.part`).
  Sets have three layers (far, ground, dark near silhouettes) so the camera shows depth. Shots are forms: camera keyframes on spoken words, subtle focus and rack focus,
  aerial perspective, acting on the words, held props, silhouettes, small looping details (breath, drips, blinking lights). Narration only — no generated music or sound effects.
  Rules: `facet/FACET-HOUSE.md` (the one-page house style every video follows), `facet/FACET-STYLE-RULES.md` (look) and `facet/FACET-FILM-RULES.md` (film).
  The app fills in house defaults (light, focus, camera drift, shot sizes) and warns when a rule is broken, so all videos come out uniform. Demo: "Under the Ice (Facet)" with the real narration.
- **Low-Poly Paper**: people, props and sets are painted as flat faceted pictures (one light, no outlines). Everything is a cut-out, so the AI only draws pictures and the kit does the rest: jointed people with live faces (12 emotions), walking, waving, pointing, holding things, sitting. The camera is a real camera in a 2.5D world: parallax, depth-of-field blur and focus pulls, fog, floating dust, light shafts, blurred foreground shapes, film grain / gate weave / halation, mood grading, attention spotlight, flow continuity between shots, composition with room in front of the face, captions that move away from faces. Same SHOT forms, same sound, same export.
- **Dark Paper Cinema**: the original dark 3D paper cut-out look.
Changing the style after assets exist means the assets must be made again (the shots can stay, but check them in Watch & fix).

## Why different chats still match
- The **look is locked** in the kit (`kit/style-kit.js` for Dark Paper, `kit/lp/` for Low-Poly): materials, lighting, lens blur, colour grade. AI chats can only build shapes with its tools.
- Every ticket carries the **same style bible**: scale table, palette, mascots, rules and examples.
- The plan gives every asset a **contract**: its exact name, size, parts, moves and set spots. Shots only use those names, so pieces made in different chats fit together.
- The app **checks every answer** for wrong names, missing parts, wrong size, colours outside the palette, crashes, and words that aren't spoken in the shot. If something fails, it writes the fix prompt for you.

## Easy mode (start here)
Click **⚡ Easy mode** in the top bar. You get 5 steps: **Start** (pick the style, upload your audio, script optional: the app listens and writes the words if you leave it empty), **Plan** (one prompt for Claude), **Assets** (grouped into a few "chat groups", one per free chat), **Shots** (one Claude Opus chat does them all), **Watch & fix** and **Export**. A gold box at the top of every page always says what to do next; **Show me** flashes the exact button, and the next button always has a gold ring. Hover any button for what it does and what comes after (turn this off with **Tips**). Long jobs (timing, checks, export) show a progress panel with the time left. **📋 Paste & read / Paste & check** paste the chat answer and check it in one click; in Easy mode anything that passes is approved by itself. If your script and audio don't match, the app tells you and offers to use what the audio says.

## Publish package, library and level up
- **The plan now includes the whole upload package**: 5+ titles (best first, with reasons), 3+ thumbnail options (text, best frame, image prompt), YouTube description, tags, hashtags and pinned comment, TikTok caption and hashtags, a hook check, the best time to post, follow-up video ideas and tips. It all shows on **Publish** with Copy buttons; **Make this thumbnail** renders that option from your own video.
- **Asset library** (top bar → **Library**): every approved asset of every video is saved per art style and never deleted with a video. The planner is shown the library and reuses assets (no chat needed); the Plan page also suggests library matches (**♻ use …**). Download / restore a backup from the Library window.
- **Detail level** (Start page): Lean (fewest chats, most reuse), Standard, Rich.
- **Level up** (Shots and Export pages): if the baseline is not enough, one prompt adds new assets and richer shots; only the new parts cost chats.

## Edit & watch, transitions and checks (new)
- **Layout:** fixed step list on the left, the page in the middle, and a right panel that always shows *What to do now*, progress, every chat with its number (Chat 1, Chat 2 …) and a live preview of any asset you click.
- **Fewer cuts:** shots shorter than 2.5 s are joined to their neighbour when the plan is read; inside a shot, camera cuts closer than 2.5 s apart become smooth moves.
- **Transitions by rule:** same place = the camera glides on, new place = dissolve, time jump = fade through dark, shock = hard cut. Change any of them on the timeline.
- **Timeline editor:** play the video, click a shot to fix it, click a round marker to change a transition. A director's report shows how often the picture changes, missing shots and things not shown.
- **Must-show check:** anything the narration names (the brain, divers, a clock…) that no asset builds is listed on the Plan page with **Add** / **Add all**.
- **Looks like:** every character gets real-life traits (gender, age, skin tone, height, hair, clothes) that the asset chats must follow.
- **Automatic look review:** add a free Gemini key in ⚙ Settings and every checked asset is looked at by Gemini (wrong gender, skin tone, age…). The key stays in your browser.
- **Improve:** any asset, also library ones, has ✨ Improve. The old version stays (Undo).
- **No freezing:** listening to the audio runs in a background worker; the progress bar keeps moving and shows the step.

## Using it step by step (full control)
1. Click **+ New**. Fill in the Project page.
2. **Topic**: load trending lists → **Copy topic prompt** → paste it into Claude → paste the answer back → click **Use** on an idea.
3. **Script**: add your links and notes (and a transcript from a channel whose style you like) → **Copy script prompt** → paste it into Claude → paste the answer back → **Read the answer**.
4. **Voice & timing**: open Google AI Studio → paste the voice style and the script → download the audio → **Upload audio** → **Make timing**.
5. **Plan**: **Copy plan prompt** → paste it into Claude → paste the JSON back → **Read plan**.
6. **Assets**: for each ticket, **Copy prompt** → paste it into a NEW chat → paste the answer back → **Check** → **Approve**. Open the **Asset sheet** to compare everything side by side.
7. **Shots**: same as assets, one ticket per chat. You can also tick "Claude mode" to do a whole cut in one chat.
8. **Watch & fix**: press Play. Click a shot to jump to it. Write what's wrong → **Copy fix prompt**, optionally with **Download video HTML** attached in the chat → paste the fixed shot → **Apply & check**.
9. **Export**: **Export video (MP4)** renders every frame at full quality. It doesn't depend on your PC's speed; a slow PC just takes longer. If the browser can't make MP4, it makes WebM, which YouTube also accepts.
10. **Publish**: pick a frame and type the text → **Make thumbnail**. **Copy publish prompt** → paste it into Claude for the title, description, tags and chapters.

## Extras
- **Background music**: Project page → Sound → add a free track from the YouTube Audio Library. It loops and gets quieter while the narrator talks. You can set the volumes for narration, sound effects and music.
- **Caption style**: size, height, words at a time, colour of the spoken word.
- **Smart paste**: on Assets and Shots, paste any chat answer into one box. The app finds which pieces it contains and checks them.
- **Approve all**: approves everything that passed its check.
- **Warning** if you change the script or timing after making the plan.
- **Keys** in Watch & fix: Space = play/pause, ← → = previous/next shot.
- **Look** (Project page): *Film look* (grain, gentle frame wobble, glow around lights) and *Atmosphere* (depth haze, floating dust/bubbles/snow/embers, soft light beams), plus small blurred foreground shapes for depth. They're tuned to stay subtle.
- **Mood grading**: every light mood also sets the colour (cold blue, warm gold, faded sepia `flashback` for the past).
- **Composition**: subjects sit on a third with room in front of the face, eyes on the upper third in vertical shots. Inside rooms the camera slides closer with a wider lens instead of hitting the walls.
- **Proportions**: if a chat builds something more than 2.5× too big or small, the app rescales it to the plan's size.
- **Continuous scenes**: shots in the same place flow into each other: the camera glides on and people keep their positions. It only cuts when the place or time changes, or with `transition: 'cut'`.
- **Captions never block faces**: they sit at the bottom, or move to the top when a face or the subject is there.
- **Balanced framing**: long shots keep everyone sharp, characters don't fill the screen, and small props never become giant.
- **No title cards**: the story is told with pictures and narration only.
- **Real people**: 9 skin tones, 8 hair colours (including grey and white), beards, mustaches and stubble, long hair and braids, so people in true stories are recognisable.
- **Characters**: body language follows the emotion (scared hunches, determined stands tall), small weight shifts, and `talk` moves the mouth in time with the narration's syllables.
- **Natural action**: sneak, crouch, hide (ducks behind cover and peeks out), peek, sit, sleep, yawn, cheer, cower, shiver, stomp, and `emerge`/`burrow` for things coming out of or going into the ground (dirt burst and mound). Listeners look at whoever is talking or at what is pointed at by themselves.
- **Attention focus** (Look card): while someone talks or acts, everything around them gets slightly darker, greyer and softer, so the viewer's eye goes to the right place. It fades in and out by itself; `spot` points it at anything, `spotlight: false` turns it off.
- **Soundtrack**: rendered in one pass, the same in preview and export. A piano-led score that follows the mood (calm, playful, mystery, tension, hope, sad, flashback) and dips under the narration; ambience (night, day, rain, underwater, room, fire); automatic footsteps and action sounds placed left/right by where things are on screen. The final mix is levelled to YouTube loudness so it doesn't sound quiet on phones. Your own music track replaces the score.

Projects and audio are saved in your browser. Use **Export project** to back up or to move to another PC.

## Files
```
index.html          the app
stage.html          the 3D stage (Dark Paper): player, checks, asset sheet, runs inside the app
stage-lp.html       the Low-Poly stage (same modes)
stage-facet.html    the Facet stage (same modes)
facet/              LOCKED (Facet): the engine (facet-kit.js), motion (facet-motion.js), rules, films
kit/facet/stagekit.js  Facet KIT + DIRECTOR for the app stage (assets, SHOT forms, captions, checks)
app/templates-facet.js Facet prompts for plan, asset and shot tickets
app/                app code: templates (all prompts), timing (Whisper + alignment), plan checks, trends
kit/style-kit.js    LOCKED look (Dark Paper): paper materials, face kit, people, lens, light, sound, recorder
kit/lp/engine.js    LOCKED (Low-Poly): the faceted drawing engine
kit/lp/rig.js       LOCKED (Low-Poly): jointed rigs, props, sets, asset registry
kit/lp/people.js    LOCKED (Low-Poly): K.person, live faces, the two mascots
kit/lp/render.js    LOCKED (Low-Poly): 2.5D camera, blur, fog, grade, grain, glow
kit/lp/director.js  LOCKED (Low-Poly): SHOT forms to camera, focus, light, moves, captions
kit/lp/check.js    Low-Poly asset checks, sheet and preview
kit/director.js     LOCKED: turns SHOT forms into camera, focus, light, moves, captions
kit/sound.js        LOCKED: offline soundtrack (score, ambience, effects, mix)
kit/piano.js        piano samples for the score
kit/stage.js        runs the stage modes (play, checks, sheet, export)
kit/vendor/         MP4 / WebM muxers (offline video export)
examples/demo.js    demo 1 ("A Hand in the Dark", Dark Paper)
examples/under-the-ice-facet/ demo ("Under the Ice", Facet, with narration; build.js makes demo.js)
examples/demo-lp.js demo ("The Lantern", Low-Poly)
examples/demo2.js   demo 2 ("The Missing Milk", 2:00 test video)
examples/the-missing-milk.html  demo 2 as a standalone playable page
```

## Running it locally (optional)
Double-clicking `index.html` mostly works. For everything to work (Whisper, video HTML export), run a small local server in this folder, for example `npx serve` or `python -m http.server`. Then open the address it prints.

## Credits
Piano samples: Salamander Grand Piano by Alexander Holm (CC-BY 3.0), via the Tone.js audio collection.

## Asset chats: automatic batching
On the Assets step, **Auto by complexity** (default) splits the asset tickets for you: a hard asset (a set, a complex creature or machine) gets a chat of its own,
medium ones (a vehicle, a machine, an animal) go two per chat, and simple ones (people, small props, small details) go 3–6 per chat. Similar kinds stay together,
so one chat makes things that match. You can still choose a fixed number of difficulty points per chat, or everything in one chat for Claude.
