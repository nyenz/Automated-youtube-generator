# Sound guide: sound effects made by code

> **The page changed on 2026-12-26. Part H says how the Sound page works now.** Where an older part names a tab, a button or prompt S5, Part H wins. The rules for the sounds themselves are unchanged.

This guide is the rulebook for every sound effect the app makes with code (`studio/forge.js`, called FORGE).
No recorded files are used. Every new sound and every change must follow it.

## 1. The big rules

1. **One sound at a time.** A recipe makes one thing happening, such as one wave or one explosion. It never makes a whole scene.
   A scene, like a beach, is several recipes placed on the timeline.
2. **At most 5 layers.** Each layer has **one job** and a plain name (snap, body, debris, tail…).
   If a sound needs a sixth layer, it is two sounds.
3. **Layers follow each other in a logical order.** Things happen in real order: contact first, then body, then texture, then the tail.
   Debris lands *after* the blast. The foam comes *after* the wave breaks.
4. **Physics decides the shape. Nothing is random for its own sake.**
   - Bigger things are **lower** and **longer**.
   - Far things lose their **highs**. They get **quieter**, have **more echo**, and an echo can come back off hills and walls.
   - A hard material makes a **short, bright snap**. A soft material makes a **dull, slow** one.
   - The sound fades out the way energy really dies: quickly at first, then slowly (an exponential decay).
5. **Beautiful, not noisy.** Every layer is filtered to its own band so the layers don't fight each other.
   Noise is always shaped by a filter and an envelope. It is never left raw.
6. **The same world for every sound.** Distance and room are done by one shared "space" (air filter, room echo, far echo).
   That way all sounds sit in the same place.

## 2. The layer jobs (pick at most 5)

| Job | What it is | Typical tools |
|---|---|---|
| Snap / contact | the first few milliseconds of contact | very short high noise burst |
| Punch / weight | the push you feel | falling low tone (sine) |
| Body | the material that was hit or moved | low-passed pink noise |
| Texture | many small parts (debris, drops, crunch, splinters, pebbles) | many tiny filtered grains, fewer over time |
| Tail / air | the dying rumble, wash or hiss | brown or pink noise with a slow decay |

Beds, like wind, use slow automation: random gusts and pitch moves on filters and volume.

## 3. The controls (same for every sound)

| Control | What it changes |
|---|---|
| Size | lower pitch, longer decay, more pieces |
| Distance | duller (air filter), quieter, more echo, plus an extra echo when it is far |
| Room | from open air to a big hall |
| Length | shorter or longer (also the number of beats, beeps or steps) |
| Brightness | duller or sharper (more crunch, more whistle) |
| Take | another natural variation of the same sound (a different random seed) |
| Layers | each layer can be turned off to hear what it adds |

## 4. The checks: every sound must pass all of them

I (Claude) can't listen, so every sound is measured with numbers before it is used. David's ears give the final verdict.

1. **No clipping:** the loudest point is at or under -1 dB.
2. **Not too quiet:** the average loudness is above -45 dB.
3. **No offset:** the wave is centred around zero.
4. **Clean start:** there is no click on the first sample.
5. **Clean end:** the last 20 ms are below -45 dB.
6. **Right length** for that kind of sound (each recipe has a range).
7. **Right attack:** hits get loud at once (within a few hundredths of a second), and builds (wind, riser, engine) get loud within their time.
8. **Right brightness:** the middle spectral centroid of the loud moments is inside the recipe's band.
   For example, an explosion is 300 to 1600 Hz and a click is 1100 to 4600 Hz.
9. **At most 5 layers.**

The Code sounds window shows this list live while you shape a sound. The test `tools/studio-check/forge.js` renders every recipe at the
default, both ends of every control and several takes, and every sound must pass every check.

## 5. The sounds that exist

whoosh, impact (Size up = deep boom), explosion, thud (body fall), heartbeat, beep (thermometer = 3 beeps),
click, ice crack, splash, wave, wind, siren, footsteps (Brightness = snow or gravel crunch), door, engine start,
breath or gasp, riser, bell or ding, paper.

How words find a sound: the search words of a cue ("ice crack", "body fall", "distant explosion") are matched to a recipe.
Extra words set the controls:
- big, deep, heavy → bigger
- small, soft → smaller
- distant, far → far away
- close → close up
- hall, cave, inside → a room
- sharp, metal, snow → brighter
- muffled, underwater → duller
- long or short → longer or shorter

## 6. Where sounds come from on the Sound page

For each cue the app looks in this order:
1. **your own folder**
2. **made by code** (3 takes)
3. **Freesound**

**Redo** moves to the next one. On a code-made sound, **Shape** opens the Code sounds window so you can change it and keep it.
Code sounds are saved inside the project as WAV files, so the preview and the MP4 use exactly the same sound.

## 7. Adding a new recipe (steps for any model)

1. Name the one thing it is. Write down its real order of events.
2. Choose at most 5 layer jobs from section 2. Give each one a name and one plain sentence.
3. Tie every number to physics. Size, distance and brightness must change it in the real direction.
4. Give it a length range, an attack limit and a brightness band.
5. Add its words to the word list.
6. Run `tools/studio-check/forge.js`. Every line must say PASS at every control setting.
7. David listens and gives the final verdict.

---

# Part B: sound design by prompt (targeted sounds for a finished video)

Part A is the ready-made code sounds. Part B is how the app makes **targeted** sounds for a finished video.
Sonnet plans and designs them, and the app builds them with physics (`studio/sfxdesign.js`). Nothing is random:
every sound comes from what is on screen and in the story at that second.

## B1. The steps (Sound page → Sound design)

1. **Sound plan (prompt N01).** The prompt holds everything about the video:
   - every part with its narration times and word times
   - what is seen, the place and time of day
   - the special shots, the joins and the big hits of the built scenes
   - the plan's lasting changes to the world
   - **the scene code itself**
   - the sound library

   Sonnet answers with `sounds` and `new_designs`:
   - each sound has a time (and an end for a sound that keeps going), the design id, a **path** (seconds, metres from the camera, side), the **space** and the volume
   - the new designs are the sounds that are not in the library yet
2. **New sounds (prompts D01, D02, …, three sounds each).** For every new sound Sonnet:
   1. **researches** with web search how that exact thing **sounds**: rates, pitches, rpm, how many blades or cylinders
   2. writes it in **long sound words** (`sounds_like`)
   3. splits it into **at most 5 layers**: complex machines and big events use all 5, simple sounds fewer. Every layer gets its own words plus what you hear of it **near** and **far**.
   4. writes the **logic** (`behaviour`) and sets each layer's **carry** (1 = heard from far away, 0 = only close up)
   5. turns each layer into numbers with one of 4 sources (B2)
3. **On the timeline.** Paste a reply and the app knows whether it is a plan or designs. Then:
   - every moment whose design is in the library is built and placed by itself, and appears in Sound effects too
   - only what changed is built again
   - Redo makes another natural variation
   - Edit moves the time, and the planned moment moves with it

**No voices:** no talking, shouting, crowds, singing or breathing. Code can't make them well.

## B2. The 4 sources (all a model may use)

| Source | For | Main numbers |
|---|---|---|
| noise | air, wash, roar, hiss, rumble | color (white, pink, brown), filter, freq, q |
| tone | whines, hums, motors, bells | wave or harmonics, freq, vibrato, noise, optional filter |
| pulses | rotor slaps, engine firing, steps, ticking | rate (hits per second, from the real rpm), accent pattern, jitter, a hit (filter, decay, optional tone) |
| grains | debris, crackle, rain, gravel, fire | density, frequency range, decay range |

Every layer also has: level, carry, pan, start and end, envelope, wobble (a living rise and fall) and changes (multipliers over time, such as an engine spooling up or a blast darkening).

## B3. The physics the app adds (the model does not have to)

- **Travel time:** the app reads each layer with the real delay of sound.
  - so **Doppler comes by itself**: the pitch is higher while the thing comes towards you and lower while it goes away
  - a far **one-shot is placed later**: 343 m away is heard 1 s after it is seen
- **Distance:**
  - loudness falls with distance
  - **detail layers (low carry) fade fast**, while deep layers (high carry) still reach you from kilometres away
  - their echo fades the same way
- **Air:** far sounds lose their highs.
- **Pulses smear far away:** up close every rotor slap is a separate crack; far away the slaps melt into a throb.
- **Space:** open air, street, forest, mountains, room, hall, cave, inside a vehicle (muffled) and under water (muffled, sound 4x faster).
  - far sounds get wetter, because the echo falls slower than the direct sound
- **Clean finish:** no clipping (soft limit at -1 dB), no offset, clean start and end. Loudness is **not** normalised, so far really is quieter.

## B4. Checks (every built moment)

1. No clipping
2. It can be heard
3. No offset
4. Clean start
5. Clean end
6. 1 to 5 layers
7. Every layer described in 12+ sound words
8. Near and far behaviour written
9. It moves slower than sound

A moment that fails shows the reason on its row.

## B5. The sound library

- Every design is kept in the browser and as `sound-library.json` in your backup folder, for **all** videos.
- The plan prompt lists it, so the same helicopter is reused instead of designed again.
- **Design** opens a sound: its words and layers.
  - hear it close, far, coming, passing or going, in any space
  - turn layers off to hear what each one adds
- **Change it with Sonnet:** write what is wrong, copy the prompt, paste the reply.
  - every change is a new version, and **Undo** goes back up to 5 versions
  - moments that use the sound are built again
- **Delete** asks first.
- **Save to a file** and **Load a file** move the library to another PC (newer designs win).

---

# Part C: David's sound lab methods (built into the design prompt)

The reference file is `docs/sound-reference/lion_creatures_doors_v3.html`: a lion roar, a growl, a snarl, a creaking door and a door slam. Its methods are now part of the engine and of prompt D01, so any model can copy them.

**New building blocks**
- **voice:** for animal and creature calls, never human voices. A soft glottal pulse is sent through 4 formants (Klatt resonators) with tight bandwidths that glide as the jaw opens. It adds "grr" flutter (about 20 a second) and a sub-octave chest pulse, and its breath noise is removed by denoise.
- **modes:** any pulse or hit can ring a bank of resonant modes (frequency, quality, strength) instead of a filter, for wood, metal, glass and hinges. Stick-slip friction is pulses through modes.
- **hits:** single hits at exact times, such as a latch click, a dry stamp or wall slap-backs.
- **drive** (on every planned moment): the highs and lows of the action, from 0 to 1, read from the video. Each layer can **follow** it by level, rate, pitch or both. For example, a door's creak speeds up and slows down with the door on screen and goes silent when it stops.
- **tone** (on every design):
  - a bass shelf at 130 Hz (bass_db)
  - clarity (how much of the highs reach you)
  - denoise (removes wind and breath noise from clean sounds)
- **saturate** (on every layer): weight for hard hits and roars.
- **Clean output:** a 25 Hz rumble filter on the final output.

**The recipes, as the prompt gives them**
- **Machines:** pulses at the rpm × blade rate, a throb at the same rate, an air wash and a whine (example 1, the helicopter).
- **Friction:**
  - stick-slip pulses whose rate follows the speed (wood 22–380 Hz, metal 42–780 Hz) through modes (wood 180–2450 Hz)
  - 2–3 hinges offset in pitch
  - a pinch squeak at 1850–2900 Hz
  - a **dry stamp** to end, never a ringing bell (example 2, the creaking door)
- **Impacts**, in this order:
  1. an air rush rising like t⁴
  2. the crack (480 Hz, 3 ms), the seal thump (52 Hz) and the sub body
  3. latch clicks at −2 and +14 ms
  4. a rebound at +42 ms
  5. wall slap-backs at +14, 27, 44 and 68 ms, each darker
- **Creatures:**
  - lion roar 66–98 Hz, growl 48–68 Hz, snarl 94–68 Hz
  - formant bandwidths 68, 92, 145, 200 Hz
  - jaw from 225/460/1220/1920 Hz to 395/770/1480/1920 Hz
  - a chest layer an octave lower
  - no wind or breath noise during the voiced part

## C2. No high ringing (December 2026)

David heard a high-pitched ringing. These were the causes and fixes:
- **The echo:** the sound design echo used comb filters, which ring like metal at high pitches. It is now a smooth, dark noise tail (convolution).
- **The helicopter example's turbine whine:** it was 3200 Hz. It is now a soft, breathy 1250 Hz.
- **The code door's latch:** it had ringing metal partials. It is now a dry latch.
- **The engine starter and the splash drops:** both are darker now.

**A new check** on every sound, "No high ringing": a narrow peak above 2 kHz must not stand more than 24 dB above the sound around it. Noise scores 12 to 18; a whistle scores 50 or more. Sounds that ARE a tone (beep, siren, bell, or a design marked `"tonal": true`) skip this check.

**Guards on what a model writes:**
- modes above 2 kHz are limited to quality 12
- bandpass hits above 2 kHz are limited to Q 4, and grains to Q 5
- the design prompt forbids pure whistles and long-ringing tones above 2 kHz

## Part D · Real sounds and the music bed (2026-12-16)

**Real recorded sounds (prompt S6).** Sound effects > Real sounds from free libraries > Copy prompt S6. Paste it in a chat with web search.
It chooses the moments (variety: no generic boom/bang, at most 2 impacts and 3 whooshes) and finds 2-3 real sounds per moment on
Pixabay, Mixkit, YouTube Audio Library, Freesound (CC0/CC BY), Sonniss GDC, OpenGameArt, Zapsplat, SoundBible, Uppbeat.
Never non-commercial (NC) or BBC (RemArc). Paste the list: each moment shows its sounds with Open. Download and press
Drop downloaded files: each file goes to the moment whose sound title matches its file name, is cut to the sound (silence
removed, -45 dB), and carries the credit line if its licence needs one. Cut changes the part and the soft start/end.
Credits are listed for the description, and Send to YouTube adds them by itself. Web moments are never filled with
code-made sounds by themselves (press Find on a row for that).

**Music bed.** The song plays from Start at, then repeats: the whole song, or a part you choose (Suggest a part picks a
steady part whose ends sound alike). Each repeat starts while the one before is still playing: an equal-power overlap of
the Soft join length (0.5-10 s, at most 40% of the part), so there is never a gap or a jump. Hear the join plays 6 s before,
the overlap and 6 s after. Ducking under speech, fade in and fade out work on top of it, in the preview and the MP4.

## Part E · Sounds of the movement, and what must be heard first (2026-12-25)

**No model guesses the time of a step.** In Living Ink the film itself reports what can be heard (player command `sounds`, `events.js`): every foot that lands and how hard, every door with the speed of its swing, every chair that slides, sitting down and getting up, with the distance and side as the camera sees it. `studio/foley.js` turns this into sound moments. It happens by itself when the Sound page opens. On, Off and Read again are in Sound design.

- One walk of one person is one sound that holds the time of every step (`hits`). Strength, pitch and the roll of the foot change a little each time, so no two steps are the same.
- The floor decides the sound: wood (restaurant, room), tile (kitchen), carpet (bedroom, office), stone (street), grass (park), sand (desert); gravel is ready too.
- They are ordinary designs: Design, Improve, Undo, Main sound, Remove. A changed version is kept in the library under the same name and wins over the built-in one. What was moved stays moved, what was removed stays away until Read again.
- The prompts N01, S5 and S6 list these sounds with their times, and say: do not plan them again; plan the place, the things, the weather and the big events around them.

**Emphasis.** Tier 1 plays at full level, tier 2 is 5 dB lower, tier 3 is 9 dB lower. The one main sound of a scene ("main": true, or the button Main sound) is 3 dB higher. A long background steps back 5 dB while a tier 1 sound plays and returns slowly. Turn "even out the effects" off to hear the raw levels.

**Models cannot hear, so measure.** The layers were fitted to 40 recordings of real footsteps and compared per octave (63 Hz to 8 kHz). The recordings were used for measuring only; none is in the app.

| Floor | Real recordings (dB per octave) | Ours |
|---|---|---|
| Shoes on a hard floor | -14 -10 -8 -6 -7 -12 -16 -18 | wood: -17 -11 -7 -5 -7 -11 -13 -16 |
| Gravel | -20 -20 -18 -11 -6 -6 -9 -12 | -17 -15 -13 -12 -8 -6 -5 -12 |

**What others do (looked up 25 Dec 2026):** OpenAI's new sound generator makes finished clips from words (paid plans, no editing of single layers). text-to-sfx-gen (MIT) lets an agent write physics code and learned the same lesson: right physics still sounds too smooth until it is measured against a recording. The Sound Design Toolkit and garjan have strong physical models but are GPL, so their code is not copied here.

**A bug found on the way:** a design could be silent the first time it was built (a filter value was set too late). Fixed; `tools/studio-check/foley.js` builds every sound for the first time and fails if one is silent.

## Part F · Shoes, pace and versions (2026-12-25)

**Shoes.** Every person who walks has shoes: flat shoes, high heels, sneakers, boots or bare feet. The form says it ("look": {"shoe": "heels"}), and the choice on the Sound page wins. The floor gives the body of a step, the shoe gives its edge. Heels: a small bright tip, then a light tap 0.13 s later. Sneakers: a dull rubber pat without a click. Boots: deeper, longer, heavier. Bare feet: a padded slap.

**Pace.** The time between two steps tells the pace: over 0.74 s slowly, under 0.43 s fast, under 0.3 s running. Slowly = the foot rolls longer and lands softer. Fast = heel and ball come together and land harder. Clicks, grit and scuffs come and go from step to step; before this they were the same every time, and that sounded monotonous.

**Versions of one sound (`studio/takes.js`).** Each sound can come from Code, Real (a recording), AI (any sound maker) or Mine (own file). They stand side by side: hear, Compare, use one, or Mix two. "Use for every sound" switches the whole video; a sound without that version stays on Code and the app says so. A version gives only the raw sound. The app still decides when, how hard, how near and in which room.
- A recording with many steps is cut into single steps by itself. No take plays twice in a row.
- Real recordings: search Freesound inside the app (only CC0, needs the free key in Settings) or add a file.
- AI: copy the words, paste them in a sound maker, add its file. The words ask for separate dry takes without echo.
- Files are kept for all videos, also in the backup folder. Remove has Undo. If a file is missing, Code is used and a warning is shown.

**AI models looked up on 25 Dec 2026.** Stable Audio 3 Small SFX: runs on a laptop without a graphics card, free under 1 million dollars a year. MOSS-SoundEffect v2: Apache 2.0, larger. Woosh (Sony): open, not for paid videos. HunyuanVideo-Foley: watches the film and makes synced sound, needs a strong NVIDIA card. All four are built into the app: see part G.

## Part G · AI sound makers inside the app (2026-12-25)

`studio/soundai.js` holds every AI sound maker; I choose which one, and each makes its own version of a sound, so all can be compared, mixed or switched for the whole video.

| Model | Where it runs | Paid videos |
|---|---|---|
| Stable Audio 3 Small SFX | on this computer, in the browser (`app/sfx-worker.js`, `vendor/sound-ai/`). About 500 MB, downloaded once, then no internet needed. Graphics chip first; if that fails, the processor | yes, under 1 million dollars a year, after a free registration at stability.ai/community-license. Powered by Stability AI |
| Stable Audio 3 online | its free page on Hugging Face | the same |
| MOSS SoundEffect 2 | its free page | yes (Apache 2.0) |
| Woosh (Sony) | a free page of somebody else | no: the app warns on the Sound page and before the MP4 |
| Hunyuan Foley | its free page; gets 8 silent seconds of the film (Living Ink only) | its own licence, not for the EU, the UK and South Korea |

- Online places can be busy, asleep or gone. The app then says what happened and what to do; nothing is lost, and the version in use stays.
- A free Hugging Face key (Settings) gives more turns. It stays in the browser and goes only to the places that need it.
- "Make the missing sounds" lets the chosen AI make every sound without its version, one after the other. Stop keeps what is made.
- Short words work best: what, how, on what, close and dry, no music, no voices (`SOUNDAI.words`). The app cuts, times, places and puts it in the room.
- The service worker keeps the model when the app is updated (`nyenz-models-v1`).
- Test: `tools/studio-check/soundai.js [model folder]`; with `- live` it asks the real online places.

## Part H · The Sound page: one road with five steps (2026-12-26)

Why it was rebuilt: there were two pages (Sound design, Sound effects), each with its own plan, its own amount, its own prompts and its own copy buttons. The same sound could come in twice, and nobody could see what to press next. Now there is one plan and one road (`studio/soundui.js`).

1. **Plan.** Choose Low, Medium or High, copy prompt N01, paste the reply. The plan says WHAT happens and WHEN, never how it is made. The whole plan is kept (`design.moments`); the amount only decides which moments play (`active()`), so it can change at any time.
2. **Choose methods.** Code by a chat, ready-made code, real recordings, own files, five AI makers, another AI. One or several (`design.methods`).
3. **Make.** Every method has its own page, because each works differently: code = groups with one prompt at a time (copy, paste, next); AI and ready-made = one button for all; real = Freesound by itself or prompt S6 through a chat; own files = drop them in.
4. **Compare and pick.** A table: sounds down, methods across. Play, use, use for all, mix two, or a different choice for each moment (`design.waysM`).
5. **Loudness.** Every effect at one normal level.

### Rules for whoever changes this page
- **One plan.** Never add a second way to plan that writes somewhere else. New ways to plan end in `design.moments` + `design.needs`.
- **A sound needs no code design to exist.** `designOf(id)` gives a name, a kind and words for a planned sound, so recordings and AI work without step "code".
- **A new method** = one entry in `M` (soundui.js), one in `TAKES.WAYS` and `TAKES.ORDER`, and a branch in `makeOne`. Steps 4 and 5 then work by themselves.
- **One red button at a time**: the next thing to press. After Copy, Paste becomes red.
- **A failure is said on the row of that sound**, in plain words. An AI maker that fails three times in a row is stopped, the rest is marked "Not tried".
- **Replacing always has Undo.** Effects from before the five steps stay under "Earlier effects" and keep playing.

### Loudness: mistakes and cures
- Mistake: the plan's own volumes (0.3 to 1) plus 5 and 9 dB between tiers plus 3 dB for the main sound made effects up to 20 dB apart. Cure: the plan's volume is not used; tiers are 0, -1.5 and -2.5 dB, the main sound +1.5.
- Mistake: a plain average made a soft click and a deep boom "equal" on paper but not to the ear. Cure: `SD.loud` measures with the ear's curve (ITU BS.1770) and ignores the silence between steps.
- Mistake: a sharp peak (a knock) kept the whole sound soft. Cure: `SD.level` catches the peak and lifts the rest.
- The level follows the voice of the video: effects 5 dB under it, long backgrounds 11 dB under it.
- Check: `tools/studio-check/soundflow.js` measures the finished sounds and fails when they are more than 4 dB apart.

### Amounts and the queue (2026-12-27)
- **Very low** (`min`): only the main sounds, with a hard limit for ALL of them (long: one per 15 s of video, short: one per 10 s). Low keeps every tier 1 sound, however many there are. Mistake before: the page said "up to 11" for Low while 68 sounds were in it. Each amount now shows how many times a sound really plays.
- **One press, then no waiting:** "Make the N sounds" makes this method first and goes on by itself with every other automatic method that is ticked (`queue`). Stable Audio on this computer goes last because it is slow. Methods that need the person (a chat, a file) are never in the queue.
- A method that fails three times in a row is left, and the next one starts. "Skip to" leaves a method on purpose. More sounds can be added while it runs.
