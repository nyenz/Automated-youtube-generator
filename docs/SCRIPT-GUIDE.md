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
