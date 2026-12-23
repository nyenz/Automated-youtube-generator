# Studio checks (run before every merge)

Headless-browser checks of every feature of the new app (Home, Style, Script & audio, parts, plan, versions, trash, offline, phone widths).

```
python3 -m http.server 8125 &          # from the repo root
mkdir -p /tmp/sc && cd /tmp/sc         # test audio: any narration WAV saved as a.wav, plus long.wav (5 copies with 0.9 s gaps),
                                       # script-short.txt / script-long.txt (its words), notes.txt (any text file)
node <repo>/tools/studio-check/check.js /tmp/sc
node <repo>/tools/studio-check/script-change.js /tmp/sc
node <repo>/tools/studio-check/controls.js /tmp/sc       # play, pause, stop, keys, undo, back buttons
```
Every line must say PASS. The test audio can be made from `facet/films/under-the-ice-20/narration.wav` and `words.js`.
node <repo>/tools/studio-check/prompts.js /tmp/sc      # One prompt mode (the default): numbered strict prompts, wrong-part reply report, one-result preview with back/next
node <repo>/tools/studio-check/sound.js /tmp/sc        # Sound page: song start, live levels, Voice/Music/Effects switches, Freesound faked (works, blocked, wrong key), related sounds, folder pick without the folder picker (Brave); needs /tmp/sc/sfxdir/hits/thermometer-beep.wav
node <repo>/tools/studio-check/fit.js /tmp/sc          # every page fits 1366 x 720 without page scrolling; phone width has no sideways spill
node <repo>/tools/studio-check/pipeline.js /tmp/sc     # stages 3 to 7 in compare mode with sample Sonnet replies (copy fixtures.js into /tmp/sc first)
node <repo>/tools/studio-check/improve.js /tmp/sc      # Watch & improve: player keys, 0.5x, loop, timeline pictures and markers, problem finder, improve prompt I01, before/after report, keep and undo, review R01, phone
node <repo>/tools/studio-check/shots.js /tmp/sc        # special shots and one take (sections 30 to 34): PASS calls follow the camera, carry joins, cut limits;: every ZOOM, FRAME, MOVE, TIME, PLACE, SHOW and TURN call draws and moves; paper joins; plan, scene prompt, reply check and improve prompt know them
node <repo>/tools/studio-check/script-write.js /tmp/sc # write the script by prompt: W01 prompt, reply cleaning, guide checks, Use this script, fits
node <repo>/tools/studio-check/twin.js /tmp/sc        # twin versions: long + short of one story share people and assets, links, W01 sees the other script, copy kept
node <repo>/tools/studio-check/both.js /tmp/sc        # Both format: pair made on the same page, Clear + Undo for format/length/topic, both audios before Next, listen to both, the audio wins, Long | Short switch
node <repo>/tools/studio-check/copymode.js /tmp/sc    # Copy mode: one prompt at a time, paste from clipboard, moves on, copied marks + history, keys, lists keep their place
node <repo>/tools/studio-check/youtube.js /tmp/sc     # Send to YouTube: guide, client ID check, upload + thumbnail + playlist + privacy with Google faked, upload-again asks, failures shown
node <repo>/tools/studio-check/fixprompt.js /tmp/sc   # fix prompt for a new chat (file + first prompt + answer + problems); random or other-prompt pastes are rejected
node <repo>/tools/studio-check/realsound.js /tmp/sc   # song repeats with soft overlaps (whole or chosen part), Hear the join; prompt S6 real free sounds, list, files placed by name, cut, credits (needs song.wav, boots-crunching-on-snow.wav, hospital-heart-monitor-beep.mp3)
node <repo>/tools/studio-check/sfxflow.js /tmp/sc      # How many (Few/Some/Many), Thin out, Start over + Undo, Freesound Hear/Use/Get all (faked), no sound twice, code sounds vary, prompt variety rules
node <repo>/tools/studio-check/dreview.js /tmp/sc      # Sound design: tab order, How many (Low/Mid/High), N01 variety, Listen and approve, Fix chips + note + variations, instant Louder/Less hiss/Undo, R01, Start over + Undo
node <repo>/tools/studio-check/dcopy.js /tmp/sc        # Sound design prompts grouped by weight, row Paste from clipboard + copied stamp, Copy mode moves on, wrong pastes refused
node <repo>/tools/studio-check/musicmix.js /tmp/sc     # music drop is smooth + holds in short pauses, Even out the song (leveler) + peaks, Clean, Set as my defaults (needs song2.wav: 10 s quiet + 10 s loud)
node <repo>/tools/studio-check/dcm.js /tmp/sc          # Sound design Copy mode: one calm view, groups, make/listen/fix/R01 per group, auto-approve on moving on, un-approve, no jumping
node <repo>/tools/studio-check/tiers.js /tmp/sc        # sound tiers 1/2/3 in S5, S6, N01 + narration hints, Low/Mid/High switch tiers in the mix, tier 1 never thinned, design tier groups, effects evened out, missing must-haves (needs boots-quiet.wav)
node <repo>/tools/studio-check/twin2.js /tmp/sc        # 2-for-1: Both by default, the short reuses drawings (name matching) and the long's sounds moved onto its words; camera/action craft in prompts; Watch & improve before Thumbnails & upload ; pair repair
node <repo>/tools/studio-check/audio-parts.js /tmp/sc  # narration in parts: join in order, trim, loudness match, reorder/replace/remove/add, old file becomes part 1, listen and split, voice parts
node <repo>/tools/studio-check/script-write.js /tmp/sc # write the script by prompt: W01 prompt, reply cleaning, guide checks, Use this script, fits
node <repo>/tools/studio-check/design.js /tmp/sc       # sound design by prompt: physics (distance, carry, air, Doppler, arrival, under water), voice, modes, hits, drive, tone, replies, library versions/undo/file, plan -> designs -> placed, design window, reuse in a new video
node <repo>/tools/studio-check/forge.js /tmp/sc        # sounds made by code: every recipe at every control end and 4 takes passes the number checks, physics directions, search words, the Code sounds window, Shape and Use for this effect, the mix, phone
node <repo>/tools/studio-check/export.js /tmp/sc       # Download video (full + small copy) from Sound, Watch and Thumbnails: made, stopped, kept after a restart, old after a change (slow: run it alone)
node <repo>/tools/studio-check/better.js /tmp/sc         # Improve one thing or person in the whole video, Living Ink and Gilded
node <repo>/tools/studio-check/ink-logic.js              # Living Ink: recipes pass, logic faults are found, ways, seats, doors and cuts work
node <repo>/tools/studio-check/ink.js /tmp/sc mp4     # Living Ink: style card, one prompt, broken/good replies, repair prompt, pictures of every shot, change a part, undo, library reuse, nobody twice by accident, watch, small MP4, phone; Gilded untouched
