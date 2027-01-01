# The movement critic

Why: A body can bend wrongly for a third of a second. A still picture or a tired eye misses it, the viewer feels it.

Read docs/next/CONTEXT.md first, sections 6b and 7b, and the movement sections of player-src/human_guide.md. Stage 02 finds collisions at a few times. This chat watches every important movement from start to end. Draft: M1 in docs/next/SONNET-PROMPTS.md.

A) THE MACHINE MEASURES, at least 24 times a second, for every person, in player-src (new file motion.js, added to mks.py)
1. FEET: a foot that carries weight does not slide (more than 2 cm) and does not go into the floor or float.
2. JOINTS: knees, elbows, wrists, fingers, neck, back stay in the range of a real body. First LOOK UP the real ranges and write them with the source into human_guide.md.
3. SELF: arm through chest, hand through hand, leg through leg, chin into collar, clothes through body, hair through hat.
4. OTHERS: body or held thing through a person, a thing, a wall, a door while it moves.
5. BALANCE: when he stands or lifts, his weight is over his feet, or something holds him. Heavy things lean him back and make him slow.
6. SMOOTH: no jump of place, turn or speed from one picture to the next; no shaking; no popping between two actions.
7. ALIVE: nobody frozen longer than 2 s without reason; two people do not move in the same rhythm; eyes and head go first, then the body.
8. CONTACT: the hand meets the thing, stays on it, and lets go where it is put down. The thing does not move before it is touched.
Result: a list with person, action, second, fault, size. And a red and green line for each person on the Grey film page.

B) REPAIR, in this order: 1 correct the movement (place of the foot, angle, time), 2 place person or thing a little differently, 3 take another fitting movement, 4 another side for the camera. 4 is only allowed for small faults and is written down. After every repair measure the WHOLE action again. Never lower a limit to get through.

C) THE EYE (M1)
9. The app makes a MOVEMENT STRIP: 12 pictures of one action, from the camera and from the side. If the brain can take a short film, send the film.
10. The brain does not get numbers. It says what he does, if it looks natural, how heavy the thing is, what he feels, and which picture is the strangest.

TEST with planted faults: sliding feet, a knee bent backwards, a hand in the chest, a door through a shoulder, a jump between two actions, a cup that flies to the hand, two soldiers in perfect step who are not marching. The machine must find all of them. Then run every ready action in the player and repair what it finds: these are the movements all videos use.

DONE WHEN: all planted faults are found, every ready action is clean from front, side and above, the strips of the 10 most used actions are sent to Nyenz, old films play as before.
