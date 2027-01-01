# Choose and connect the brains

Why: Brains can look at many pictures without copy and paste. His automation app already has them, so nothing is built or downloaded twice.

Read docs/next/CONTEXT.md first, section 6c. This stage works in TWO repos: nyenz/Automated-youtube-generator (the video app, a web page) and nyenz/agent (Nyenz Automation Agent, a Windows program in Python). Read HANDOFF.md of the agent first. A raised version number there is published to his laptop by itself: merge only when ALL its checks are green.

WHAT EXISTS in nyenz/agent
- nyenz_agent/local_ai.py: llama.cpp with three models that can see pictures. CAREFUL with the names: id "tiny" = Smallest (Qwen 3.5 0.8B), id "small" = MIDDLE (2B, about 1.9 GB), id "medium" = SMARTEST (4B, about 3.4 GB). Download, check and removal are done there. LocalAI.ask(system, user, image, rules, max_tokens); "rules" is a grammar that forces the form of the answer.
- nyenz_agent/brains.py: Gemini and Gemma 4 (OpenRouter) with his own keys, and the rest time after a limit.
- nyenz_agent/background.py: a small server on 127.0.0.1 for the browser add-on. It refuses every web page on purpose. Keep that.
WHAT EXISTS in the video app: studio/critic.js (Gemini key in Settings, or copy and paste).

BUILD IN THE AGENT
1. A second, separate door for the video app on 127.0.0.1 with its own secret: state (which brains are here, which is running, download progress), ask (words, one picture, form), download (model), stop. It answers ONLY the address https://nyenz.github.io and only with the right pairing code. It can only answer questions: no mouse, no keyboard, no files, no keys are ever sent out. Browsers ask for permission when a web page talks to a program on the same laptop: handle that properly and explain it in simple words.
2. Pairing: the agent shows a 6 digit code, he types it once into the video app. "Disconnect" on both sides.
3. One question at a time. While a video is being made, the laptop brain rests: both need the same graphics chip.

BUILD IN THE VIDEO APP: Settings, tab "Brains"
4. Cards: Laptop smallest, Laptop middle (DEFAULT, he has it already), Laptop smartest (button Download with size and free space), Gemini, Gemma, Sonnet by copy and paste. Each card: ready or not, what it is good at, its measured mark and seconds per picture on HIS laptop.
5. He chooses one brain for all, or under "More" one for each job: small questions, pictures, movement, story, beauty. He always wins. If the chosen brain is not there, the app says so and asks; it never changes the brain silently. Copy and paste is always there.
6. Small brains get SMALL questions: one picture, one question, short fixed answers ("How many people? 0, 1, 2, 3 to 5, 6 to 20, more"). The app puts the answers together. Never give a small brain a sheet of 12 pictures and a long form.
7. An answer is a HINT until it is proven: ask the same question twice in other words; if the answers differ, it counts as "not sure" and goes to the stronger brain or to Nyenz.

IS IT WORTH IT? Build the exam first: 40 pictures with known answers (20 with a fault, 20 good) from stages 02, 08b and 09. Run it for every brain he has. Show: faults found, faults invented, seconds. A brain under 80 % for a job is not offered as good for that job; he may still choose it, with a clear note. Tell him honestly if the middle one is too weak for a job.

OPTION, only when he says go: the agent carries the big prompts to Sonnet in his browser and brings the answers back. His own sign-in, slow pace, he clicks human checks himself. Read the rules of the website first and tell him what they say.

DONE WHEN: with the real agent on a Windows test machine the video app gets an answer about a picture from the middle model; a wrong code, another web page and a closed agent are refused or explained; without the agent everything works as before; the exam table is sent. What was tested only without his graphics chip is said clearly.
