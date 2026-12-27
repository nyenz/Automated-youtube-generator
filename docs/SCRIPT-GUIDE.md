# Script guide: writing the narration (NYENZ LEARN)

The app's **2. Script & audio → Write the script** tab uses this guide:

1. Write a topic or paste a story.
2. Pick the length.
3. Press **Copy script prompt W01** and paste the prompt into Opus or Sonnet, with web search on.
4. Paste the reply back into the app. The app takes the script out of it and checks it against this guide.
5. Press **Use this script** to put it in the Script box.

The code is in `studio/scriptw.js`. The prompt is section 1 below, plus these additions:
- research first
- the 5 beats timed to the chosen length
- the Zack D. Films lessons (section 5)
- a self-check before replying

---

## The guide (as written by David)

---

### 1. The Copy-Paste Master Prompt
*Save this in your notes. Whenever you have a new story or transcript, paste this prompt above it:*

> **Role:** You are a viral short-form documentary scriptwriter for an educational storytelling channel called *NYENZ LEARN*. 
>
> **Task:** Rewrite the story below into a high-retention narration script formatted strictly for a Text-To-Speech (TTS) voiceover generator.
>
> **Target Length:** Exactly **[325 words]** *(Note: change this number using the Cheat Sheet below depending on how long you want the video).*
>
> **Style & Pacing Rules:**
> 1. **The Cold Open Hook:** Start immediately with a bizarre, ultra-specific physical detail, number, or object (e.g., *"Seven degrees Celsius."* or *"One loose shoelace."*). Never start with *"Imagine..."*, *"Have you ever..."*, or *"In this video..."*
> 2. **Short, Punchy Cadence:** Mix very short, dramatic sentences with medium explanatory sentences so the rhythm keeps viewers hooked. Zero fluff or filler words.
> 3. **Subtle Real-Life Anchor:** Ground the story naturally early on (*"This isn't a movie. It actually happened on [Date] in [Location]."*).
> 4. **Simple Analogies:** Explain any complex science, engineering, or survival mechanic using an everyday comparison (e.g., comparing a freezing brain to a smartphone dropping into battery-saver mode).
> 5. **Visceral Sensory Details:** Focus on physical sensations—crushing pressure, freezing cold, roaring fire, ticking clocks, or haunting human moments.
> 6. **The Kicker Ending:** End with a chilling moral, ironic twist, or unforgettable golden rule that makes viewers want to rewatch or comment.
>
> **Strict TTS Formatting Rules:**
> - Output **ONLY** in clean, standard paragraphs.
> - **NO** timestamps, **NO** `[Visual cues]`, **NO** sound effect tags, **NO** narrator labels, and **NO** bolding/asterisks.
> - Spell out tricky numbers, symbols, and seat codes so an AI voice reads them smoothly (e.g., write *"seat three B"* instead of *"3B"*, *"two hundred and twenty-eight"* instead of *"228"*, *"degrees Celsius"* instead of *"°C"*).
> - Use periods and em-dashes (`—`) to force natural dramatic pauses.
>
> **Source Story:**  
> [PASTE YOUR TEXT OR TRANSCRIPT HERE]

---

### 2. TTS Duration Cheat Sheet (Calibrated to Your Generator)
Based on the exact timings you tested earlier, your TTS voice reads at roughly **162 words per minute (about 2.7 words per second)**. Use these exact word counts when asking an AI for a specific video length:

| Desired Video Length | Ask the AI for this Word Count | Best Use Case |
| :--- | :--- | :--- |
| **0:55 – 1:00 min** | **150 – 160 words** | Fast YouTube Shorts / TikTok / IG Reels |
| **1:30 min** | **240 – 250 words** | Standard engaging Shorts (high completion rate) |
| **1:50 min** | **295 – 310 words** | Detailed Shorts with a setup + science twist |
| **2:00 min** | **320 – 335 words** | Maximum-depth Shorts / Mini-stories |

*(Tip: Always ask the AI to count its own words and adjust if it misses by more than 10 words.)*

---

### 3. The 5-Beat Viral Structure (So You Can Spot a Bad Script)
Before you put any AI script into your TTS tool, check that it hits these 5 beats in order:

1. **Beat 1 — The Anomaly (0:00–0:10):** Drop a strange fact that creates an instant question. *(e.g., "Why did doctors refuse to warm a freezing boy?" / "Why did an engineer saw gaps in the railroad?")*
2. **Beat 2 — The Real-World Setup (0:10–0:30):** Quickly establish who, where, and when, plus the exact moment everything went wrong.
3. **Beat 3 — The Hidden Mechanism (0:30–1:00):** Reveal the invisible cause or counter-intuitive science (e.g., thermal expansion, metabolic pause, offline radar).
4. **Beat 4 — The Race / Impact (1:00–1:35):** High-tension action—69 minutes of CPR, crawling through burning wreckage, tracks buckling sideways.
5. **Beat 5 — The Human Gut-Punch & Punchline (1:35–2:00):** A small emotional detail (the apple juice box, riding a tricycle again) followed by a sharp, quotable final line.

---

### 4. Quick TTS Voice Hacks
* **Fixing Stumbles:** If your TTS rushes past a dramatic sentence, replace a comma with a **period** or an **ellipsis (`...`)**. AI voices pause twice as long at periods than commas.
* **Emphasizing Key Words:** If the TTS sounds flat on an important word, try spelling it phonetically or separating it into its own short sentence (e.g., *"Every instinct says warm him up. Wrong."*).
* **Checking Time Before Generating:** Paste the AI's script into a free online word counter—if it sits at **320–330 words**, you know before clicking generate that it will land right around **2 minutes**.
---

## 5. What we learned from Zack D. Films (research, December 2026)

Sources: a breakdown of the channel's storytelling ([youtubesummary.com](https://youtubesummary.com/summary/m2t0HTKdIl8)) and an analysis of its most-viewed short, *How Stitches Work*, about 253 million views in 31 seconds ([Daniel Rusnok](https://danielrusnok.substack.com/p/how-a-faceless-channel-engineered)).

- **Start when something is already happening or going wrong.** There is no introduction, so the viewer has a reason to stay at once.
- **Every line does a job:** it raises a question, reveals something or moves the story on. A line that does none is cut.
- **A chain of small developments**, each one leading to the next.
- **One question, answered, then stop.** The video ends where the curiosity ends. A short video people rewatch beats a longer one they leave.
- **Narration and animation go together.** The picture shows what the voice says and changes about once a second, and every change adds information.
- **True stories** where possible, told in plain language for an international audience.
- **Packaging:** a short title that does the thumbnail's job, with one emoji.

How the app uses this:
- the Zack D. lessons are in prompt W01
- the "write for pictures" rule makes every sentence something the Gilded Kasumi scenes can show

## 6. The checks the app runs on a pasted script

| Check | FIX (must change) / LOOK (worth a look) |
|---|---|
| Length within 10 words of the target (2.7 words a second) | FIX if more than 30 off, LOOK if 11 to 30 off |
| Cold open: a short first line, not "Imagine / Have you ever / In this video / Today / Did you know" | FIX for a banned opener, LOOK if the first line is long |
| No timestamps, [visual cues], sound tags, narrator labels, bold, headings | FIX |
| No digits or symbols (% ° $ & / # @); everything spelled out | FIX |
| Punchy rhythm: short lines (6 words or less) mixed with medium ones, average 16 words or less | LOOK |
| No sentence over 30 words | LOOK |
| At least 3 paragraphs (one per beat; the app starts parts at blank lines) | LOOK |
| A real-life anchor (a date, a place, "this actually happened") in the first third | LOOK |
| At least one everyday comparison | LOOK |
| Kicker ending: a last line of 14 words or less | LOOK |
| Dramatic pauses with em-dashes or ellipses | LOOK |
| No channel talk ("subscribe", "in this video", "let's dive in") | FIX |

---

## 7. Story blueprints (from the Creatorize breakdown, December 2026)

David's second guide analysed how Creatorize reverse-engineers viral shorts. The core lesson: pasting viral transcripts into a model fails, because it needs to know **why** each beat works. Here is what the app takes from it.

**Story shapes in "Write the script"**
- **5 beats (true stories):** the NYENZ LEARN guide above.
- **8 steps (broken-rule rescue):**
  1. World Hook, 0–10%
  2. Wonder & One Rule with a hard deadline, 10–20%
  3. Omen, then the Hero, 20–36%
  4. The Big Outing, 36–45%
  5. The Sign Comes True early (the midpoint flip), 45–58%
  6. Failed Warning, then the planted Tool, 58–67%
  7. The Race, 67–91%, with the **peak at about 83% on a last-second rescue**, 2–3 s before the disaster
  8. Everyone Made It & a new future-tense rule that mirrors the opening, 91–100%

  It comes with the three hook formulas (rare world rule, rule + hard deadline, omen before the midpoint) and the do and don't lists.
- **Your own blueprints:** press **Blueprints**, paste links or transcripts of 1 to 5 reference shorts, and copy prompt **B01**. Use it in a model that can watch videos (Gemini) or read transcripts (Opus).
  - The model takes **two looks** at each video.
  - It maps the beats, the intensity curve, the retention devices and every *planted early, paid off later* pair.
  - It returns one blueprint in **percent of runtime**, so the shape fits any length.
  - Paste the reply back: the blueprint is saved and picked, and you can delete it later.

**What every script prompt now asks for (any shape)**
- **A plan before the script** (a `plan` block):
  - the one question the video answers
  - the rule and its deadline
  - the planted elements, each with a keyword that must appear early and late
  - the open loop, the failed first attempt, the peak and its percent, the hero's name, and words per step
- **Planted early, paid off later:** everything that matters at the end appears in the first 35% and pays off in the last 35%.
- **Language:**
  - most sentences 3–10 words
  - 1–3 word fragments at turns ("Noon." "Three miles.") and dead stops at shocks
  - sentences get shorter as tension rises, lists of three for scale, concrete visual words
  - for the 8 steps: present tense to open, then the story in the past, then a future-tense close

**New checks on a pasted script**
- **Most sentences in range:** the middle sentence length is inside the shape's range.
- **Shorter sentences in the race:** sentences in the race (60–92%) are no longer than at the start.
- **Planted early, paid off later:** each keyword appears in the first 35% and the last 35% (FIX if not).
- **Enough planted elements:** at least the shape's minimum is planned.
- **Hero not named too early** (FIX if named before 15% in the 8-step shape).
- **No plan block:** a LOOK note, because the planted checks can't run.

**What we kept different on purpose**
- **Speed:** the reference voice reads about 190 words a minute, but **your TTS voice reads 162**. Word counts use 162, so the length is right for your audio.
- **Cuts:** the reference cuts about every 3.2 s. The Gilded Kasumi rule is **one continuous take**, so the same rhythm comes from a new camera move or reveal about every 3 s, not hard cuts.
- **Sound:** the reference analysis can't hear sound. The app plans it: the sound plan prompt now asks for a silence drop 0.5–1.5 s before the big turn and before the peak, and the strongest sound on the peak moment.
- **Not built:** an automatic in-app analysis of reference videos (download, cut detection, frames, two-pass vision). It needs a video downloader and a vision model, and this app uses only free tools that live inside it. Prompt B01 does that job in Gemini or Opus instead.

---

## 8. The order of "Write the script" and the story finder (December 2026)

**Steps:**
1. Format
2. **Length**
3. **Topic**
4. Write

The length comes before the topic, so the story finder knows how long the video is. Some stories only fit a Short; others need 10 minutes.

**Prompt T01, the story finder**, is one Opus chat in 3 rounds. The prompt forces the model to do one round per reply and then stop for your choice. It uses tappable options if the model has them; otherwise it shows a numbered list and asks you to reply with a number.
1. **Angles:** it researches your broad topic (e.g. Chinese dynasties) and offers 10 angles, such as war, founding, one person, a clever trick, weird but true, disaster, mystery, betrayal, hidden science or survival. They are ranked by how likely they are to get views, and each says if it has stories that fit your length.
2. **Six stories:** for the angle you pick, it gives 6 true, specific stories that fit your length. Each has a title, the hook, what the story is about (3–5 sentences in order), the facts, why it will go viral and why it fits the length.
3. **The finished story:** for the story you pick, it checks the facts again and replies with one `chosen_story` block. You paste that into the app.

After that, step 4's script prompt (W01) carries the whole story into the same chat: the breakdown, the facts and the sources.

---

## 9. Long videos: the voice in parts (December 2026)

Free voice tools often spoil after a few minutes of text: the voice drifts, mumbles or changes. So long videos are voiced in parts.

**The script prompt (W01) for long videos:** the model ends a paragraph at a natural pause about every 400 words, and never mid-thought.

**2 · Voice & audio → "Voice it in parts"** appears for scripts over about 2:40.
- It cuts the script into parts of at most 2:00, 2:30 or 3:00. Cuts happen only at paragraph ends, or at sentence ends inside a very long paragraph, and no word is lost.
- Each part has a **Copy part N** button. Use the same voice and settings for every part.

**Narration audio** takes one file, or several parts at once.
- The parts are joined in name order: part 1, part 2, … part 10.
- The silence at the ends of each part is trimmed, and every part is brought to the same loudness (a quiet part is boosted, a loud one lowered).
- A 0.6 s pause goes between parts.
- The result is one 44.1 kHz WAV that never clips.
- Each part can be heard alone, moved up or down, replaced or removed (it asks first), and **Add part** puts a new one at the end.
- An old single file becomes part 1 when you add a part. One file on its own works exactly as before.
- If the parts change after "Listen and split", the timing is cleared (an undo snapshot is kept) and the app tells you to listen again.

---

## 10. Twin versions: one story as a long video and a Short (December 2026)

**How to make one:** in step 1 of "Write the script", press **Make the Short version too** (or **Make the Long version too**). The video's menu on the home page has the same option.

**The twin gets:**
- the same style and the same story (topic and chosen story)
- the other format and a length that fits it
- its own script, voice and timing

**The two are linked:**
- the sidebar shows **Twin: name**
- step 1 shows the twin and how many people and assets it reuses, with an **Open** button

**Shared drawings:** every person and asset already drawn for one version goes into the other version's project file.
- The app makes no new drawing jobs for them; only what is new gets a job.
- The plan prompt tells the model to reuse them with exactly the same names.
- Drawings added to one version later are picked up by the other when it opens.
- If one version is deleted, the other keeps its own copy.

**The twin's script prompt (W01)** includes the other version's script as a reference. It tells the same story with the same people, places and objects.
- A short version keeps only the strongest question, the turn and the ending.
- A long version goes deeper, with re-hooks.

---

## 11. Anti-cliché rule (David, December 2026)

**The rule:** never use meta-commentary such as "This isn't a movie", "Here is the hidden machine", "Remember this name" or "Think of a water filter". Never include irrelevant textbook trivia or historians' names. Tell the story directly, with raw tension.

**What changed:**
- **The anchor:** this replaces the guide's old example ("This isn't a movie. It actually happened on…"). The real date and place are now woven into the action ("January, nineteen ninety-nine. A frozen pond in Michigan.").
- **Analogies:** they are woven into the sentence ("like a dying phone"), never announced ("Think of…", "Imagine…").
- **W01:** it includes the rule word for word, in strict form.
- **New FIX check, "No clichés or meta-commentary":** it catches "this isn't a movie", "this actually happened", "here's the twist / hidden …", "remember this name", "think of a…", "imagine", "did you know", "fun fact", "let that sink in", "buckle up", "historians", "according to" and "scholars say".


## The script page since 2026-12-27: copy once, paste once, done
1. **Problem Chain** (`chain` in `SCRIPTW.BLUEPRINTS`) is the first way of telling a story, and the one new videos start with. A mission in the first sentence; every fix works and causes the next problem; the one big, human answer stays hidden until the end. It came from comparing a cold-survival video with our bunker script: 11 against 0.5 "you" in 100 words, 5 against 1 "but" or "so", and one stretch of 115 s with no turn. The other shapes also got the KEEP THEM WATCHING rules.
2. **One prompt for the long and the short script.** One code block: `=== PLAN ===`, `=== LONG SCRIPT ===`, `=== PLAN ===`, `=== SHORT SCRIPT ===`. One that is missing can be asked for alone; a pasted reply never throws the other one away.
3. **Any way of copying works** (`SCRIPTW.read`). Mistake before: a reply selected with the mouse left the plan inside the script. Ten ways are in the test.
4. **The app puts small things right** (`SCRIPTW.tidy`): numbers, signs and years in words, tags out. It says what it changed, with Undo. **Copy the fix** (W02) asks the chat for only the bad sentences; `applyFix` puts them in place and says which ones it could not find.
5. **Where it gets slow** (`SCRIPTW.pace`): the time between two turns. Mistake before: the word "historian" alone was called a cliche, also for a person in the story. Now only "historians say" and "according to" them.

Red means it must be fixed. Amber never stops anybody.

---

## One project, two videos (27 December 2026, version 2026.12.27-3)

David: a long and a short of the same story are one project. The story, voice and drawings are done once; the last steps can be done for one or for both. Balance: few prompts, but each small enough for a free Sonnet chat.

| Step | How it works now |
|---|---|
| Home | One card per project, with a Long line and a Short line. One name. Trash asks: only the long, only the short, or both |
| Script | One prompt, one reply, two scripts (as before) |
| Voice | The long and the short side by side; one press listens to both |
| Film form (Living Ink) | One list of prompts, B01, B02… About 7 parts each (`INK.PAIR`), with the short parts that tell the same moment. Short parts are S1, S2… |
| Prompts (Gilded) | One list. Order: long plan, long drawings, short plan, new short drawings, all scenes. The short plan waits for the drawings, so nothing is drawn twice |
| Check the pictures | Both on one page, or one with the tabs |
| Sound | "Same sounds in both": planned and made once in the long. The short takes what fits its words. "Each its own" separates them |
| Watch, Thumbnails, Upload | A strip shows Sound, MP4, Thumbnail and YouTube for each. Work on one, or press Make both videos / Upload both |

**"like" (Living Ink):** the short does not write a scene again. `{"part": "S2", "like": "4.1", "len": 6}` copies scene 1 of long part 4. The app sets the times, puts everybody in place and picks shots for the tall picture.

**Rules in the code**
- One reply for both is all or nothing: if one video cannot be played, neither is changed. Undo takes it out of both.
- Sounds are compared three ways (last copy, the short now, the long now). What David changed in the short stays.
- A short that already had its own sounds is never changed by itself.
- A new name does not make an MP4 "old".
- A pair with wrong endings in the names ("china · Short" for the long one) is put right by itself.

**Mistakes and cures**
- Parts made earlier with K prompts are not asked for again; only the missing ones go into the B prompts.
- Saving uses the open video. Before the open video changes, a waiting save is written first (`flushSave` in `setP`).

Test: `node tools/studio-check/project.js <folder>`.
