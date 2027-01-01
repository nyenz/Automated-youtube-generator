# Drafts of the prompts the APP gives to Sonnet

These are not for the person who builds the app. The app fills the {{boxes}} and Nyenz copies them into a normal Sonnet chat. Test each with a real answer and improve it. Every prompt ends with the same two lines: "Answer with ONE json code block and nothing else. Never ask a question."

## K1 The script critic (before the voice is recorded)
You are a strict listener. You can leave at any second. You will also have to DRAW every sentence.
SCRIPT IN PARTS: {{script}}  LENGTH: {{seconds}} seconds  FORMAT: {{long or short}}
For each part ask: 1 see: can I draw this as somebody doing something, a place, a map or a count? 2 pull: is a question open, or does it answer one and open the next? 3 new: did I know this already? 4 true: could this be wrong? 5 voice: would a person say it like this, in one breath?
Then:
- leave: the part where most people would stop, and why.
- heart: one small thing or sentence that comes back. If there is none, say where it could come from inside THIS story. Do not invent facts.
- lines: only sentences that must change, at most 10, the worst first. Keep the voice of the writer, keep the length, keep every fact.
{"REPLY":"K1","leave":{"part":0,"why":""},"heart":"","lines":[{"part":0,"old":"exact old sentence","new":"","why":""}],"check_facts":[""]}

## U1 Understand (whole film, once)
You are the story editor of a narrated video. Do not think about pictures yet. Read the whole script twice.
SCRIPT: {{script}}
Answer these, short and concrete:
- heart: ONE small thing, person or sentence that is there near the start, returns, and means the most at the end. Not the topic itself.
- power, danger, secret: who can stop whom; who may lose what; what is hidden from whom.
- feeling: the feeling at the start, at the turning point, at the end.
- questions: 8 to 14 lines "part | the question the viewer has now | the part that answers it". At every moment at least one question is open.
- strongest: the 3 moments people will remember, and why.
- truth: facts a picture could get wrong (year, clothes, vehicles, size, who was there), each with a source, or the word "guess".
{"REPLY":"U1","heart":{"what":"","first":0,"again":[0],"last":0,"means":""},"power":"","danger":"","secret":"","feeling":["","",""],"questions":[""],"strongest":[{"part":0,"why":""}],"truth":[{"fact":"","source":""}]}

## L1 Scene logic (whole film, once)
You check if a scene would look like this in REAL LIFE. Heart of the story: {{heart}}. Truth: {{truth}}.
MOMENTS (number, seconds, words): {{moments}}
For each moment write one line of json:
- happens: what somebody DOES or what changes. Use the verb of the sentence. "Trucks keep coming" = truck after truck drives past, not a parked truck.
- people: who is there and HOW MANY really. A town, a crew, a convention, a hall full of guests are many people.
- size: how big in metres, if the words speak of size.
- who_works: who does this job in real life? The boss plans and gives orders, he does not dig.
- reacts: who sees it, and what changes in the face or body.
- kind: now, memory, plan, fear, map, screen, count, cut-open. Choose something other than "now" when it explains faster.
- new: what the viewer knows after this moment that he did not know before. If nothing: join it with its neighbour.
Example. Words: "The shelter has to hold more than a thousand people, so the hole you dig is enormous, and the town can't miss it."
{"m":9,"happens":"diggers and forty men eat a giant pit into the hill, dust rises over the roofs","people":{"workers":40,"townspeople":12,"you":1},"size":"pit 120 m wide, 20 m deep","who_works":"crew with machines; you stand at the edge with the plan","reacts":"townspeople stop in the road and stare; one child points","kind":"now","new":"this is far too big for a hotel wing"}
{"REPLY":"L1","moments":[...all...]}

## T1 The list of things (whole film, once, before the journey)
You are the props master of a film. A lazy list gives fake things: a truck that is a box with wheels. Look up how each important thing was really built.
MOMENTS WITH WORDS AND WHAT HAPPENS: {{logic}}. Year and place: {{truth}}. Things the library already has: {{library}}.
List every thing the pictures need. For each:
- role: star (the story is about it or somebody uses it), helper (near the action), background.
- type: the real kind, year and country. "1950s American dump truck, 6 wheels", never only "truck".
- size: length, width, height in metres.
- does: what moves, opens, holds, pours, breaks.
- must: for a star 10 to 18 parts, for a helper 5 to 9, for background 0 to 3. Only parts without which it looks fake, big parts first. Each with where it is and its size.
- used: two signs of age or use that fit its story.
- from: the library thing to start from, or "new".
Example: {"id":"truck_randy","role":"star","type":"1950s American dump truck, 6 wheels","size":[7.2,2.4,2.7],"does":"drives, body tips, springs sink under the load","must":["cab with curved roof, front","split windscreen with frame","doors with handle and gap","2 mirrors on arms","grille with upright bars","2 round lamps with glass","bumper","mudguards over the front wheels","6 tyres with rim, hub and pattern","frame under the body","fuel tank, left","tipping body with ribs","tail gate with hinges","exhaust pipe"],"used":["mud up to the door","dented bumper"],"from":"new"}
{"REPLY":"T1","things":[...]}

## J1 The journey (whole film, once)
You plan ONE flowing camera journey. You do not write camera numbers.
You have: heart {{heart}}, questions {{questions}}, scene logic {{logic}}.
1. Join the moments to chapters of 40 to 90 seconds. A chapter is one place, or a few places that touch.
2. For each chapter draw a small map in words: which place is beside, above, inside which other place, and what joins them (window, door, stairs, earth, road). Put places near each other so the eye can really travel. If the real places are far apart, travel on a map.
3. For each moment: main (the ONE thing to look at), near_or_far (detail, face, waist, full, wide, vast), how (the way the eye comes here: follow a person, follow a thing, through the window, over the roof, down through the earth, into the map and out the same way, stay), why (what forces us to look there NOW).
4. Rhythm: after very near comes very wide, then near again. Two or three quiet moments. One great first view for each important place.
5. The heart returns: {{heart}}. Say in which moments and what is different each time.
Read it aloud: every line joins with SO or BUT. If you say "and then", repair it.
{"REPLY":"J1","chapters":[{"id":"A","moments":[1,2,3],"map":[{"place":"study"},{"place":"city","where":"outside the study window"}],"way":[{"m":1,"main":"","size":"","how":"","why":""}]}],"heart_returns":[{"m":0,"different":""}]}

## J2 The plan critic (red and yellow moments, in a new chat)
You did not make this plan. Be hard and fair. Heart: {{heart}}.
MOMENTS WITH WORDS, PLAN AND MARKS: {{moments}}  (each with the moment before and after)
Marks 0 to 2: clear (I understand it with the sound off), active (something changes), new (I learn something), size (right number of people, right scale), joined (SO or BUT with the moment before).
For each weak moment:
1. fault: one short sentence.
2. ideas: three really different pictures: a) the real event with the right people and size, b) a map, count, cut-open view, screen or memory, c) one small detail that says it all.
3. pick: a, b or c, and why it is stronger next to its neighbours.
4. set: the new plan line.
Do not touch good moments. Do not make the moment longer than its words.
{"REPLY":"J2","fix":[{"m":0,"fault":"","ideas":["","",""],"pick":"b","why":"","set":{"happens":"","main":"","size":"","how":"","why":"","people":{}},"marks":{"clear":0,"active":0,"new":0,"size":0,"joined":0}}]}

## C1 Staging and people (one chapter)
Now you direct people. The machine places the camera and checks that nobody walks through things.
CHAPTER: {{chapter plan}}  WORDS WITH SECONDS: {{words}}  PEOPLE SO FAR: {{people}}  LISTS: {{only the acts, feelings, things, places this chapter needs}}
{{short form rules: cast, do, act, beats}}
Rules that matter most:
- Every action lands on its word: "@horrified".
- Something is different after every action.
- A thought: he sees it, he stops, he reacts ("realise").
- Others react a moment later, each in his own way.
- Nobody only stands there. What was he doing one minute ago?
- The number of people is the number from scene logic. Use "crowd" and "row".
- A new person: known by his outline alone, clothes of his job and year, a colour that no wall here has.
{"REPLY":"C1-{{id}}","people":{},"props":{},"places":{},"scenes":[...]}

## G1 The critic looks at the grey film (one chapter, with the picture sheet)
Look at the picture first, before you read on. It has {{n}} numbered grey pictures. Orange is the main thing.
1. For each number write in 6 words what you THINK is happening.
2. Now read the words spoken at each number: {{words}}. Where your guess is wrong, the picture is wrong.
3. Be a viewer who can leave any second. Where would you leave?
4. Look for: only a person in a room; too few people; no size; nobody reacts; the same picture twice; a boss who works like a worker; the main thing small or hidden; no reason to look.
The machine already checked floating things, collisions and camera speed. Do not talk about them. Colour comes later.
Give at most 8 corrections, the 3 worst first. Change as little as possible. Keep what works.
{"REPLY":"G1-{{id}}","saw":["1: ..."],"leave_at":0,"marks":[{"n":1,"clear":0,"active":0,"new":0,"size":0,"joined":0}],"fix":[{"part":3,"scene":1,"beat":2,"set":{},"why":"voice says enormous hole, I see three men"}]}

## N1 The continuity keeper (only the breaks the machine could not solve)
You watch over one thing: nothing in this film changes without a cause.
THE STATE BEFORE AND AFTER: {{ledger lines}}  THE WORDS BETWEEN THEM: {{words}}
For each break choose: a) keep the old state, b) show the cause (who did it, in which moment, as a small action inside a moment that exists already), c) time has passed: say how we see that.
Prefer a. Use b only if the change matters to the story. Add no new scene.
Also say: does somebody here know, hold or react to something too early?
{"REPLY":"N1","fix":[{"break":1,"pick":"a","set":{},"why":""}],"too_early":[{"who":"","what":"","part":0}]}

## V1 The flow critic (one chapter, with the flow strip, in a new chat)
Look at the strip. Each move has 3 small pictures (start, middle, end), then the picture where the camera rests. The map shows its way from above.
1. Tell the way of the camera in one sentence, without reading the reasons.
2. At which picture do you not know where you are?
3. For each move: what made us look there? If you find no answer, the move is wrong.
4. Now read the reasons and words: {{moves}}. Numbers: {{moves per minute, rest, turn}}.
5. Look for: a move that shows nothing; no rest on the important thing; three pictures of the same size; the same angle for fear and for peace; light that leads to another place than the camera; a move only to show off; two moves that could be one.
You may change: stay instead of move, order, size, angle, the way (window, door, follow, rise, map), side of the light. At most 6 corrections, the worst first. Fewer moves are better than more.
{"REPLY":"V1-{{id}}","way":"","lost_at":[0],"no_reason":[0],"fix":[{"m":0,"set":{"how":"stay"},"why":""}]}

## M1 The movement critic (one action, with the strip or a short film)
You see ONE action in 12 pictures, in order: above from the camera, below from the side. Do not read on yet.
1. What is he doing? One sentence.
2. Which picture looks the strangest for a real body, and why? (Or "none".)
3. How heavy is the thing? How does he feel?
4. It should be: {{action}}, thing: {{thing, weight}}, feeling: {{feeling}}. Where does it not fit?
5. What would a real person do before, during and after this (look, lean, shift the feet, breathe out)? Name at most 2 things that are missing.
The machine already measured collisions and joints. Talk only about what looks unnatural or unclear.
{"REPLY":"M1","does":"","strange":{"n":0,"why":""},"weight":"","feels":"","missing":["",""],"fix":[{"who":"","at":0,"set":{},"why":""}]}

## Q1 Small questions for the laptop brain (one picture, one question at a time)
System: You look at one picture. Answer with one of the given answers only. If you cannot see it, answer "not sure".
Questions the app can ask: How many people? [0|1|2|3 to 5|6 to 20|more|not sure] / Is a face clear to see? [yes|no|not sure] / What is the person doing? [stand|sit|walk|carry|dig|write|talk|lie|other|not sure] / Does something float in the air? [yes|no|not sure] / What is the biggest thing? [{{four names}}|not sure] / Is it inside or outside? / Day or night? / Is anything in front of the main thing?
Ask each important question twice in other words. Different answers count as "not sure".

## D1 Which things need detail (whole film, once)
The machine measured how near the camera comes: {{orders}}. For the {{n}} most important things say what makes them REAL and tells who owns them: {"thing":"","story":"who used it, since when","must":["the must-have parts from T1, now with their size in mm where the camera comes near"],"show":["3 details one can see at {{mm}} mm"],"never":"what would be wrong for the year"}.
{"REPLY":"D1","things":[...]}

## A1 Build one thing
Build ONE thing for the film: {{name}}. It is seen from {{sides}}, as near as {{distance}}, smallest detail {{mm}} mm. Its story: {{story}}. Real size: {{size}}. A person uses it like this: {{use}}.
{{shape words: box, rod, ball, disk, tube, turned, plate, round, repeat, ring, mat, colour, finish}}
Order: big form first and right in size, then the parts that make it work, then edges, then signs of use on the side the camera sees. Soft edges. Nothing hangs in the air. MUST HAVE, all of them: {{must}}. At least {{parts_min}} and at most {{parts}} parts. A plain box or ball is never the finished form of something important. Say where the hand holds it ("work").
Look at it in your mind from the front, the side and above, find 3 mistakes, repair them, then answer.
{"REPLY":"A1","name":"","parts":[...],"work":[x,y,z]}

## A2 The asset critic (one thing, with its picture, in a new chat)
Look at the picture: one thing from the front, the back, near, and beside a person. Do not read on yet.
1. guess: what is it, how old is it, who uses it?
2. It should be: {{name}}, {{real size}}, {{year}}. Its story: {{story}}. The camera comes as near as {{distance}}.
2b. MUST HAVE: {{must}}. Name each one you can NOT see in the picture. One missing = it does not pass.
3. Marks 0 to 2: form (known by its outline), size (beside the person), use (I see how it works and where a hand goes), edges (soft, layered, no plain blocks), signs (use and age on the seen side).
4. Correct in this order and stop at the first level that is wrong: form, size, use, edges, signs. At most 5 corrections. Stay under {{parts}} parts.
THE THING NOW: {{parts json}}
{"REPLY":"A2","guess":"","missing":[],"marks":{"form":0,"size":0,"use":0,"edges":0,"signs":0},"change":[{"part":0,"set":{},"why":""}],"add":[],"remove":[]}

## P1 The cast (whole film, once)
People of the story: {{who}}. Year and place: {{truth}}. Walls and colours of their places: {{colours}}.
For each person: age, height, build, face, hair, clothes of the job and year, ONE strong mark (a scarf, a bent back, a red tie), one colour that no wall has, how they stand and walk, what their hands do when they wait. No two alike in outline. The main person is the easiest to find. Real people: an invented person who fits the role.
{"REPLY":"P1","people":{"<id>":{"as":"","part":"","look":{},"mark":"","stands":"","hands":""}}}

## P2 The character critic (with the cast sheet, in a new chat)
Look at the sheet: all people side by side, near faces, feelings, hands. Do not read on yet.
1. guess for each: age, work, character, and which one is the main person.
2. feelings: name the feeling in each face.
3. They should be: {{people}}. Where you were wrong, the picture is wrong.
4. Which two could be mixed up? Whose face is flat, dull or strange? Whose clothes do not fit the year?
At most 5 corrections, the worst first.
{"REPLY":"P2","guess":{},"mixed_up":[["",""]],"fix":[{"who":"","set":{},"why":""}]}

## B1 The beauty critic (2 to 3 chapters, with the colour sheet)
Look at the picture sheet for one second, then away. Which numbers do you remember?
1. For each number: where did your eye go first? Is that the main thing: {{mains}}?
2. The 3 weakest pictures and why, in this order: light, clear shape, depth, colour.
3. The 2 pictures people would stop for.
4. Do two places look alike? Is a face flat, dull or unclear?
You may change ONLY light, colours of place and clothes, something near at the edge, haze, one prop. Never the story, the camera or the time. Use as many colours as you like, but one thing must win.
{"REPLY":"B1-{{id}}","eye":["1: ..."],"weak":[{"n":0,"why":""}],"best":[0,0],"fix":[{"part":0,"scene":0,"set":{"light":{},"colours":{}},"why":""}]}

## R1 The director's review (whole film, once, in a new chat)
You see this film for the first time. The sheet shows one picture for every {{n}} seconds, in order.
1. Without reading: what is the story? What is the feeling at the start, the middle, the end?
2. Now the words: {{words}}. Heart: {{heart}}. Still open: {{faults}}.
3. Marks 0 to 2 for each scene: story, people, light and colour, detail, joined to its neighbours. (10 is the best. Under 7 goes back.)
4. The film as a whole: does it get stronger? Is the strongest picture on the strongest moment? What repeats? Where does it look cheap or empty? Does the heart come back and mean more?
5. The 5 worst seconds, and for each WHERE the fault comes from: story, plan, staging, asset, light.
6. The ONE change that helps the whole film most.
Be honest, do not praise. If the film is good, say which 3 pictures prove it.
{"REPLY":"R1","story":"","marks":[{"scene":0,"story":0,"people":0,"light":0,"detail":0,"joined":0}],"worst":[{"at":0,"why":"","from":"staging","set":{}}],"repeats":[""],"best":[0,0,0],"one_change":""}

## S1 The short
Same story, tall picture, {{seconds}} seconds. Its own plan, not a cut-down long one.
WORDS: {{short words}}  PEOPLE AND THINGS THAT EXIST: {{list}}
- one: the ONE thing this short is about.
- first: the picture of the first second. It must raise a question without words.
- way: moments as in J1, one flow, something new every 2 to 3 seconds, main thing in the middle, movement up, down, nearer, farther.
- last: a last picture that can run into the first.
- extra: at most 5 new things.
{"REPLY":"S1","one":"","first":"","way":[...],"last":"","extra":[]}

## FIX One moment he does not like
At {{time}} the voice says "{{words}}". Now we see: {{plan line}}. Nyenz says: "{{his words}}". Give the smallest correction that solves exactly this.
{"REPLY":"FIX","fix":[{"part":0,"scene":0,"beat":0,"set":{},"why":""}]}
