# Camera, light and logic: the rules of Living Ink

What good film makers do, in plain words, and where the app does it. **M** = the machine does it by itself or checks it. **D** = the director (the model) decides it in the form.

## 0. The floor: the least that is good enough
The restaurant film of 25 December 2026 is the minimum. Better is welcome, worse is not.
1. **The machine repairs first.** Weak camera cuts, a lamp or sun of its own, a missing look, a person who jumps between scenes: the app changes these by itself.
2. **What is left is "below your minimum".** It goes into the repair prompt as a must, not as a hint.
3. **Before the MP4 the whole film is checked once more.** What is still too weak is shown there.
4. **No update may fall below it.** A test plays the restaurant film and measures light, dust, shot lengths and shot sizes.

No picture stays longer than 7.5 s (9 s when the form asks for it). Nobody turns on the spot before a walk.

## 1. What matters most in a cut
Walter Murch's order, by weight: emotion 51, story 23, rhythm 10, where the eye is 7, the flat picture 5, the room 4. So: when two rules fight, the one that carries the feeling wins. [1][2]

| Rule | In the form | Who |
|---|---|---|
| Every shot has a reason: it shows something new (a place, an action, a feeling) | `why` in the scene | D |
| Far = where are we. Near = what do they feel | `size`: far, wide, full, waist, bust, face, eyes | D |
| Strong feeling = nearer. Never start at the nearest: leave room to go closer | "hides" and strong feelings need face or eyes | M checks |
| Cut on a word, a look or a movement | `"at": "@word"` | D |
| **Hands tell it.** An important handling (chair, letter, key) gets one shot of 1.5 to 2 s with size `hands` | `size`: hands | D, M in `auto` |
| **Through the eyes.** When somebody finds somebody, show it once as that person sees it | `"eyes": id` | D |
| Never three far shots in a row: floor instead of feelings | reported | M checks |
| People in the background do not pull the camera away | `"shots": "auto"` | M does it |
| A shot stays 3 to 5 s. Shorter for danger and joy, longer for grief | under 1.2 s and over 9 s is reported | M checks |

## 2. The camera
| Rule | Why | Who |
|---|---|---|
| **The line (180 degrees).** Between two people who face each other runs a line. The camera stays on one side of it [3] | on the other side they seem to swap places | M reports |
| **30 degrees.** The next shot of the same person moves the camera by 30 degrees or changes the size by two steps [4] | or the cut looks like a mistake | M reports |
| **Matching shots.** Speaker and listener get the same size and height [4] | they are equal. Different sizes = one is stronger | D |
| **Look room.** Free space on the side where the person looks; a little air over the head [5] | the picture breathes | M does it |
| **Height.** Eye height = equal. Low = strong. High = small, weak | | D: `height` |
| **Camera moves mean something.** Push in = it gets important. Pull out = alone, or the end. Slide = we look on. Follow = we go along | no move without a reason | D: `move` |
| **Focus** leads the eye: sharp is what matters | | M does it, D: `focus` |
| **Eye trace.** The next important thing appears near the place where the eye already is [2] | fast cuts stay readable | D |

## 3. The light
| Rule | Who |
|---|---|
| **Three lights.** Key makes the shape, fill decides how dark the shadows are, back light cuts the person out of the background [6] | M |
| **The key comes from the side**, never from beside the camera: that is flat [7] | M |
| **Motivated light.** It comes from something in the picture: sun, window, lamp. It stays on the same side for the whole scene [6] | M |
| **Contrast is a feeling.** 2:1 friendly, 4:1 drama, 8:1 and more: danger, secrets [8] | D: `mood` |
| **Bright scenes lean to good feelings, dark ones to bad ones** [9] | D: `mood`, `time` |

`mood`, one per scene. Change it when the feeling of the story changes, not in every scene:

| mood | what it does | for |
|---|---|---|
| plain | the light of the place | explaining, everyday |
| warm | honey light, rich colour | home, love, safety |
| hope | light, soft shadows | the turn to the good |
| sad | pale, cool | loss, regret |
| cold | blue, little colour | distance, truth, facts |
| tense | hard contrast, light from the side, dark corners | decision, quarrel |
| danger | hard contrast, warm dark | threat |
| mystery | dark, blue, light almost from behind | secret, question |
| memory | almost no colour, brown | the past |

## 4. People move like people
- **Small.** Recordings are of actors who show a movement; a film needs less. Every movement is played at 45 to 90 percent. `"energy": "small" | "normal" | "big"`. Big is for one moment in a video. **M**
- **Never frozen, never busy.** A resting person breathes, shifts weight, and hands and fingers drift by a few millimetres on slow clocks that never fall together. (Idea learned from a study of a procedural arm: a slow drift of about 12 mm, a slower breath of 5 mm, a soft spring behind it.) **M**
- **One main thing at a time.** The second movement (a finger, a look) helps the first one, it never competes [10]. **D**
- **Eyes first**, then the head, then the body. An answer comes 0.2 to 0.6 s after the question. **M**

- **Nobody is furniture.** When one person makes a big move (comes in, stands up, walks past), everybody close by answers within about half a second: eyes first, then the head, then a little of the shoulders. People who talk go on talking. The one who is being looked for does not see her too early. **M**
- **The reaction gets its own picture.** When somebody passes in front of another person, cut to the face of that person before he covers it, and let the eyes follow him. **M**
- **Nothing in a rhythm.** What repeats every second looks like a robot. The sitting recording was 0.9 s long and played again and again: it looked like shivering. Now it runs sixteen times slower, a speaker nods on some words only, and the head drifts once in several seconds. **M**
- **Nobody walks in straight pieces.** A way round a table is one flowing curve. Each foot is planted on the curve, the head turns first. **M**

### The natural filter
| Question | A robot | A person: what the machine does |
|---|---|---|
| How does he leave? | stands up, stops, turns, walks | the first step begins before he is quite upright, and the body comes round during the first two steps |
| How does he arrive? | walks, stops, turns, turns again | the last steps already turn to where he will stand or sit |
| He must face back the way he came? | turns on the spot | walks a small bow round the chair |
| How does he sit down? | stops in front of the chair first | sits down out of the last step |
| When does she move? | everybody at once, or long after | when she sees that the chair is ready |
| How does the head turn? | like a camera on a motor: always aimed, always the same speed | eyes first, then the head with a soft start and a soft end, then a little of the shoulders. Small changes are left to the eyes. While sitting down or getting up, he looks where he puts himself |
| Why does he stand still? | no reason | only to wait, to look, or to hold something |

Reported by the checks: a turn on the spot next to a walk, two turns in a row, a short stop between two walks. **M**

## 4b. The look of a big film
| Rule | What the machine does | Who |
|---|---|---|
| **One strong light, not light everywhere** | a room is lit through windows: pools and beams of light on the floor and the walls, quiet shadow between them | M |
| **The light goes to the people it is about** | in the evening the windows give nothing: the lamp nearest to the two who act lights them, with real shadows; a white tablecloth throws light back up on their faces; the room sinks slowly into the dark. Always a lamp one can see in the picture | M: `"time": "evening"` |
| **Dust, not fireflies** | dust motes are tiny, slow and faint, and are seen only inside a beam of light. One in fifteen may **glint**: a third of a second, once in 7 to 13 seconds, never two together on purpose | M |
| **A cut never switches the light on** | one place has one light. Whoever walks stands in light where a shot begins and where it ends; the shadow is on the way between. At a door it is dark, and she walks into the window light | M |
| **Colour does not run through a cut** | outside all is a drawing. The colour starts after the cut, in one shot without a break | M |
| **You can see the air** | light beams hang in the room, dust shows only where the beam is, never on a face | M |
| **The face keeps its light** | in a near shot the light moves round until one cheek has it and the other keeps its shadow | M |
| **Start with a detail** | the step, a shoe, a hand, then the person, then the place. Not the whole room at once | M at a door, D |
| **The focus travels** | from the step to the shoe to the hand on the door; behind the person the world is soft | M |
| **Depth** | something soft in front (a shoulder, a table), the person, the room behind | M: `over`, D |
| **Few moves, slow moves** | the camera waits and lets the person walk into the picture | M |
| **Big and small** | one wide picture with a small person, then a face | D |

## 4c. Ink and colour: the sign of our style
| Moment | What we see | Who |
|---|---|---|
| The video opens | a pencil drawing; colour flows in from the thing that matters, with a glowing edge. At a door it starts when the hand touches it | M |
| Place or time changes | the colour runs back into the drawing, the next scene is a drawing first, then colour | M |
| The same place goes on | a plain cut | M |
| The end | `"out": "ink"`: it ends as a drawing | D |

## 5. The logic filter: does it make sense?
Two passes before any picture is drawn. First pass: **why** does each person do this? Second pass: what does the viewer **know** at this second?
| Question | What happens |
|---|---|
| **Why does she look round?** | because she sees others first. With guests in the room, `find` shows her view: one guest, the next one, and then the right person, who waves because she has not seen him. In an empty room nobody looks round: reported |
| **Who opens the door?** | we see it: shoes, hand on the door, then from inside with the light. Never a door that is simply open |
| **How did she get there?** | we see her start, walk and arrive. Nobody is suddenly at the table |
| Is somebody looking for somebody? | `find`: he stops, looks one way, the other way, sees the person, goes there. Two people who search for each other never stand face to face already (the machine reports under 2 m) |
| Does somebody speak? | the others look at the speaker; the speaker looks at the nearest listener |
| Does somebody come in? | the others notice, 0.1 to 0.4 s apart |
| Do two talk at once? | reported |
| Where was he in the scene before? | `"at": "same"`: same place, same chair, same thing in the hand. A jump of more than 1 m is reported |
| Do the words of `why` and the actions fit? | "looks for", "sits down", "comes in", "leaves" without the action is reported |

## 6. The practical filter: nothing goes through anything
| Question | What happens |
|---|---|
| Is something in the way? | people walk round tables, cupboards and each other, with soft corners |
| Would he stand inside a thing? | he is moved to the nearest free spot, and the note says so |
| Does the chair fit? | hips go to the height of this seat, knees bend to fit, on a high seat the feet hang; hands lie on the thighs, with or without armrests |
| Is the chair under the table? | it stands pulled out, or with enough time (or `"pull": true`) he pulls it out with a hand on its back |
| Is there a door? | `enter` and `leave`: the leaf opens, he goes through a real opening, the leaf closes |
| **What moves this object?** | nothing moves by itself. The door leaf follows a palm, opens far enough for elbow, hip and foot, and a soft closer shuts it when the person is out of its way |
| **Where are both hands?** | always on something or hanging: seat edge while the chair slides, thighs while sitting down, one hand on the table, both hands on the rail of a chair that is pulled or pushed |
| **What do the feet do?** | a chair slides because legs push; the feet follow with two small steps. The one who pulls walks backwards, the one who is pushed in lifts the feet and sets them again |
| Two people do one thing? | they are planned in turns (he, she, he, she): she goes to the chair only when it stands ready, he pushes while she still settles |
| How deep does he bow? | less than the recording: nobody dips the head over a laid table |
| Is there no time for all this? | **do it or cut:** when the camera cuts anyway, he sits after the cut. Fast videos skip what the viewer can imagine: walking to a chair, opening a door |
| Hair and clothes? | long hair hangs on its own bone and is pushed out of neck, shoulders and back; cloth never goes through skin |

## Sources
1. [Murch's Rule of Six, University of Texas](https://cloud.wikis.utexas.edu/wiki/spaces/rtf318/pages/80022510/Murch+s+Rule+of+Six) 2. [Eye trace and the Rule of Six, No Film School](https://nofilmschool.com/2018/08/editing-eye-trace-mind-rule-six-incorrect) 3. [The 180-degree rule, Adobe](https://www.adobe.com/creativecloud/video/discover/what-is-the-180-degree-rule) 4. [Grammar of the Shot, chapter 5](https://www.oreilly.com/library/view/grammar-of-the/9780240526010/12_Chapter5.html) 5. [Cinematography notes, Williams College](https://www.cs.williams.edu/~morgan/cs371-f14/reading/cinematography.pdf) 6. [Cinematic lighting, B&H](https://www.bhphotovideo.com/explora/video/buying-guide/cinematic-lighting) 7. [Basic lighting, Adorama](https://adorama.com/alc/basic-cinematography-lighting-techniques) 8. [Lighting ratios, StudioBinder](https://www.studiobinder.com/blog/lighting-ratios/) 9. [Cutting: how movies hold attention](https://link.springer.com/10.1186/s41235-016-0029-0) 10. [Twelve principles of animation](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation)

The percentages of movement, the times and the mood settings are our own, found by looking at our films.
