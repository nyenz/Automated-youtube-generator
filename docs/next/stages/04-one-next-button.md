# The plan file and one Next button

Why: Sonnet got story, camera, people, light and things in ONE prompt for six parts. It never saw the whole film. Generic pictures were the result.

Read docs/next/CONTEXT.md first. This chat builds the FRAME for the new way of working. The prompts themselves come in the next chats; use the drafts in docs/next/SONNET-PROMPTS.md as they are.

WHY: a weaker model gives good answers to small, clear questions and generic answers to one giant question.

BUILD
1. A new box in the project: P.ink.film = {on: true, step, understand, logic, journey, chapters: [{id, parts, state: "empty|grey|approved|colour|done"}], orders, critic: [], notes: []}. Old projects have no such box and work exactly as before. New Living Ink projects get it. A switch in Settings brings back the old way.
2. The steps the owner sees, one after the other: Understand, Scene logic, Journey (whole film each) -> for each chapter: Staging, Grey check -> Assets -> Light and colour check -> Sound as today.
3. ONE Next button that always shows only the next thing: "Copy this prompt" -> "Paste the answer" -> "Drop this picture and copy this prompt". It says in plain words why this step exists and how many are left.
4. Answers are CORRECTIONS when something exists already: {"part": 3, "scene": 1, "beat": 2, "set": {"size": "full"}, "why": "..."}. Write one function that applies them, one that refuses wrong ones with a plain sentence, and one Undo per answer. Keep the last versions as the app does now (d.old).
5. LOCKS: an approved chapter cannot be changed by a later answer, unless he presses "Open again".
6. Every prompt carries only what this job needs. Show its size in characters. Whole film steps under about 15,000, corrections under about 6,000.
7. A chapter is a piece of story of 40 to 90 s with one place or one way through places, not "six parts".

KEEP: one long and one short of the same story (pairs), the library, Undo, backup folder, Copy mode.

DONE WHEN: with saved fake answers a whole project can be clicked from Understand to an approved chapter; a wrong answer, a half answer and an answer for another step are refused with a clear sentence; closing and opening the app keeps everything; old projects pass all tests. Live.
