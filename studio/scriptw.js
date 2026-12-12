/* SCRIPTW — writing the narration script by prompt (rules: docs/SCRIPT-GUIDE.md).
   You give a topic or a story -> the app makes prompt W01 (the NYENZ LEARN master prompt, the 5 beats timed to your length,
   what we learned from Zack D. Films, the TTS rules) -> you paste it into Opus or Sonnet -> you paste the script back ->
   the app cleans it and checks it against the guide -> "Use this script" puts it in the Script box. */
(function () {
  'use strict';
  var W = {}; window.SCRIPTW = W;
  W.WPS = 2.7;   // your TTS voice: about 162 words a minute (measured)
  W.PRESETS = [
    { id: 's60', label: '1:00', words: 155, use: 'Fast Shorts, TikTok, Reels' },
    { id: 's90', label: '1:30', words: 245, use: 'Standard Shorts (high completion)' },
    { id: 's110', label: '1:50', words: 302, use: 'Detailed Shorts: setup + science twist' },
    { id: 's120', label: '2:00', words: 328, use: 'Maximum-depth Shorts, mini-stories' }
  ];
  W.secs = function (n) { return n / W.WPS };
  function fmt(s) { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') }
  W.fmt = fmt;
  /* the 5 beats, timed as a share of the length (from the 2-minute guide: 0:10, 0:30, 1:00, 1:35, 2:00) */
  W.BEATS = [
    { n: 1, name: 'The Anomaly', end: .083, what: 'drop a strange fact that creates an instant question' },
    { n: 2, name: 'The Real-World Setup', end: .25, what: 'who, where, when, and the exact moment everything went wrong' },
    { n: 3, name: 'The Hidden Mechanism', end: .5, what: 'the invisible cause or counter-intuitive science, explained with an everyday comparison' },
    { n: 4, name: 'The Race / Impact', end: .79, what: 'high-tension action: the struggle against time, pressure, cold, fire' },
    { n: 5, name: 'The Human Gut-Punch & Punchline', end: 1, what: 'one small emotional detail, then a sharp, quotable final line' }
  ];
  W.beatTimes = function (words) { var T = W.secs(words), a = 0; return W.BEATS.map(function (b) { var r = { n: b.n, name: b.name, what: b.what, from: fmt(a * T), to: fmt(b.end * T) }; a = b.end; return r }) };

  /* ---------- story blueprints: percent-of-runtime shapes (so one shape fits 0:30 or 2:15) ---------- */
  W.BLUEPRINTS = [
    { blueprint_name: 'NYENZ LEARN 5 beats', id: 'nyenz5', builtin: true, archetype_summary: 'A true story or a science twist: a strange fact, who/where/when, the hidden mechanism, the race, a human gut-punch and a quotable line.',
      story_arc_steps: W.BEATS.map(function (b, i) { var from = i ? W.BEATS[i - 1].end : 0; return { step_number: b.n, name: b.name, start_pct: Math.round(from * 100), end_pct: Math.round(b.end * 100), intensity_target: [7, 4, 5, 9, 7][i], narrative_function: b.what, constraints: [] } }),
      peak_placement: { target_pct: 70, peak_type: 'race', note: 'The highest tension is in the race, before the gut-punch.' },
      hook_templates: [{ pattern_name: 'Cold open number', template: '[ULTRA-SPECIFIC NUMBER OR OBJECT]. [ONE LINE THAT MAKES IT STRANGE].' }],
      language_rules: { sentence_word_range: [3, 14], use_triads_for_scale: false, hero_name_not_before_pct: 0 },
      foreshadowing_rules: { min_planted_elements_in_first_35_pct: 1, must_pay_off_in_last_35_pct: true },
      do_list: ['Real-life anchor early (date and place)', 'One everyday comparison for the science', 'One small human detail near the end'], dont_list: ['Do not start with "Imagine", "Have you ever" or "In this video".', 'Do not end with a call-to-action.'] },
    { blueprint_name: 'Broken-Rule Rescue (8 steps)', id: 'rescue8', builtin: true, archetype_summary: 'A world with a rare rule and a hard deadline; an omen; an underdog with a boring hobby and an inherited tool; the rule breaks early; the first warning fails; the planted tool saves everyone at the last second; a new rule mirrors the opening.',
      story_arc_steps: [
        { step_number: 1, name: 'World Hook', start_pct: 0, end_pct: 10, intensity_target: 7, narrative_function: 'Open with an extraordinary world rule with a big or rare number and a crowd waiting for it.', constraints: ['Do not start with the hero\'s name or backstory.'] },
        { step_number: 2, name: 'Wonder & One Rule', start_pct: 10, end_pct: 20, intensity_target: 6, narrative_function: 'Rapid wonders (a new sight every 1 to 2 seconds), a tiny early joke or payoff, then ONE safety rule with a hard deadline.', constraints: ['The rule must have a clock.'] },
        { step_number: 3, name: 'Omen & Hero Setup', start_pct: 20, end_pct: 36, intensity_target: 3, narrative_function: 'Plant a weird, unexplained omen BEFORE meeting the hero; then the hero (about 25%), their boring or underdog hobby, an inherited tool and an old saying.', constraints: ['The omen stays unexplained until after the midpoint.'] },
        { step_number: 4, name: 'The Big Outing', start_pct: 36, end_pct: 45, intensity_target: 5, narrative_function: 'Everyone goes into the forbidden or temporary zone; the hero goes farther out than anyone else.', constraints: [] },
        { step_number: 5, name: 'The Sign Comes True', start_pct: 45, end_pct: 58, intensity_target: 8, narrative_function: 'The hobby detects the danger first; the opening rule breaks early and the premise flips; the viewer sees the danger before the crowd.', constraints: ['Break the rule well before its deadline.'] },
        { step_number: 6, name: 'Failed Warning, Then the Tool', start_pct: 58, end_pct: 67, intensity_target: 8, narrative_function: 'The first warning fails, which forces the hero to use the inherited tool planted in step 3.', constraints: ['The first attempt must fail.'] },
        { step_number: 7, name: 'The Race', start_pct: 67, end_pct: 91, intensity_target: 10, narrative_function: 'Cross-cut between the fleeing crowd and the hero falling behind; the peak is a last-second rescue 2 to 3 seconds BEFORE the disaster hits.', constraints: ['Peak on the rescue, not on the impact.', 'Sentences get shorter as tension rises.'] },
        { step_number: 8, name: 'Everyone Made It & New Rule', start_pct: 91, end_pct: 100, intensity_target: 6, narrative_function: 'Account for everyone mentioned earlier with lists of three; end on a new future-tense rule that mirrors the opening.', constraints: ['No call-to-action.'] }],
      peak_placement: { target_pct: 83, peak_type: 'rescue_before_impact', note: 'The 10 of 10 moment is the last-second rescue, 2 to 3 seconds before the disaster.' },
      hook_templates: [
        { pattern_name: 'Rare world rule', template: 'In this world, once every [RARE TIME SPAN], the [NATURAL THING] [DOES SOMETHING STRANGE] for [SHORT TIME], and you can [WONDERFUL THING YOU CAN NEVER NORMALLY DO].' },
        { pattern_name: 'Rule + hard deadline', template: 'And there\'s only one rule: [SIMPLE SAFETY RULE WITH A TIME LIMIT]. That\'s when [DANGER RETURNS].' },
        { pattern_name: 'Omen before the midpoint', template: 'But here\'s the weird part: this morning, every [ANIMAL OR BACKGROUND THING] in town [DID SOMETHING UNUSUAL].' }],
      language_rules: { opening_tense: 'present', story_tense: 'first_person_past', closing_tense: 'future', sentence_word_range: [3, 10], use_triads_for_scale: true, turn_style: 'short_fragments_and_dead_stops', hero_name_not_before_pct: 15 },
      foreshadowing_rules: { min_planted_elements_in_first_35_pct: 3, must_pay_off_in_last_35_pct: true, require_visual_rhyme_ending: true },
      do_list: ['Fragments at turns: "Noon." "Three miles." "Hours early."', 'Dead stops at shocks: "It was singing." "I screamed. Nobody heard me."', 'Lists of three for scale: "every family, every kid, every grandma"', 'Concrete, visual words (ocean, ladder, cliffs, glowing)'],
      dont_list: ['Do not open with the hero\'s name or backstory.', 'Do not give a rule without a hard deadline.', 'Do not use a rescue tool in the climax that was not planted early.', 'Do not let the hero\'s first warning or plan work.', 'Do not use long, slow sentences in the race.', 'Do not end with a call-to-action.'] }
  ];
  /* clean a blueprint a model made (Module 3 shape) so it can never break the app */
  W.normBlueprint = function (b) {
    b = b || {}; var steps = Array.isArray(b.story_arc_steps) ? b.story_arc_steps : [];
    steps = steps.map(function (s, i) { return { step_number: i + 1, name: String(s.name || 'Step ' + (i + 1)).slice(0, 60), start_pct: Math.max(0, Math.min(100, +s.start_pct || 0)), end_pct: Math.max(0, Math.min(100, +s.end_pct || 0)), intensity_target: Math.max(0, Math.min(10, +s.intensity_target || 5)), narrative_function: String(s.narrative_function || '').slice(0, 400), constraints: (Array.isArray(s.constraints) ? s.constraints : []).map(String).slice(0, 6) } }).filter(function (s) { return s.end_pct > s.start_pct }).slice(0, 14);
    if (steps.length < 3) return null;
    var lr = b.language_rules || {}, fr = b.foreshadowing_rules || {}, rng = Array.isArray(lr.sentence_word_range) ? lr.sentence_word_range : [3, 12];
    return { blueprint_name: String(b.blueprint_name || 'My blueprint').slice(0, 60), id: 'bp-' + String(b.blueprint_name || Date.now()).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40), archetype_summary: String(b.archetype_summary || '').slice(0, 600), story_arc_steps: steps,
      peak_placement: b.peak_placement ? { target_pct: Math.max(0, Math.min(100, +b.peak_placement.target_pct || 80)), peak_type: String(b.peak_placement.peak_type || ''), note: String(b.peak_placement.note || '').slice(0, 300) } : null,
      hook_templates: (Array.isArray(b.hook_templates) ? b.hook_templates : []).slice(0, 6).map(function (h) { return { pattern_name: String(h.pattern_name || ''), template: String(h.template || '').slice(0, 300) } }),
      language_rules: { opening_tense: lr.opening_tense || '', story_tense: lr.story_tense || '', closing_tense: lr.closing_tense || '', sentence_word_range: [Math.max(1, +rng[0] || 3), Math.max(3, +rng[1] || 12)], use_triads_for_scale: !!lr.use_triads_for_scale, turn_style: lr.turn_style || '', hero_name_not_before_pct: Math.max(0, Math.min(50, +lr.hero_name_not_before_pct || 0)) },
      foreshadowing_rules: { min_planted_elements_in_first_35_pct: Math.max(0, Math.min(6, +fr.min_planted_elements_in_first_35_pct || 0)), must_pay_off_in_last_35_pct: fr.must_pay_off_in_last_35_pct !== false, require_visual_rhyme_ending: !!fr.require_visual_rhyme_ending },
      do_list: (Array.isArray(b.do_list) ? b.do_list : []).map(String).slice(0, 12), dont_list: (Array.isArray(b.dont_list) ? b.dont_list : []).map(String).slice(0, 12) };
  };
  W.stepTimes = function (bp, words) { var T = W.secs(words); return bp.story_arc_steps.map(function (s) { return { n: s.step_number, name: s.name, what: s.narrative_function, from: fmt(s.start_pct / 100 * T), to: fmt(s.end_pct / 100 * T), words: Math.round((s.end_pct - s.start_pct) / 100 * words), intensity: s.intensity_target, constraints: s.constraints } }) };
  /* B01: ask a model that can watch videos (or read transcripts) to make a blueprint from reference shorts */
  W.blueprintPrompt = function (refs) {
    return 'PROMPT B01 · STORY BLUEPRINT FROM REFERENCE SHORTS\nYou are a story analyst. Study the reference shorts below (watch them if you can; otherwise use their transcripts, descriptions and any frames you can see). Do not copy their words: find WHY they keep people watching, and turn that into a reusable blueprint in percent of runtime, so it fits any length.\n\n' +
      'PASS 1: For each video write down: the idea (one paragraph), the promise of the first second, the first 3 seconds as SEEN / HEARD / READ / WHY IT WORKS, every beat (time, what happens, what it SUGGESTS), an intensity curve (0 to 10 over time), retention devices (rule, countdown, open loop, underdog setup, omen, stakes, pattern break, twist, obstacle, early payoff), and every PLANTED EARLY, PAID OFF LATER pair (plant time, payoff time, element). Also note sound: silences before turns, risers, hits.\n' +
      'PASS 2 (second look): go back to the key moments (midpoint flip, rescue, opening and closing) and correct anything you got wrong in pass 1. List the corrections.\n' +
      'THEN: where the videos agree, write ONE blueprint (if there are several videos, keep only what they share; do not overfit to one).\n\n' +
      'REFERENCES:\n' + (String(refs || '').trim() || '[PASTE LINKS, TRANSCRIPTS OR NOTES HERE]') + '\n\n' +
      'Reply with your notes, then ONE ```json code block in exactly this shape (percent of runtime, 0 to 100):\n```json\n' + JSON.stringify({ blueprint_name: 'string', archetype_summary: 'string', story_arc_steps: [{ step_number: 1, name: 'string', start_pct: 0, end_pct: 10, intensity_target: 7, narrative_function: 'string', constraints: ['string'] }], peak_placement: { target_pct: 83, peak_type: 'rescue_before_impact | twist | reveal', note: 'string' }, hook_templates: [{ pattern_name: 'string', template: 'string with [BLANKS]' }], language_rules: { opening_tense: 'present', story_tense: 'first_person_past', closing_tense: 'future', sentence_word_range: [3, 10], use_triads_for_scale: true, turn_style: 'short_fragments_and_dead_stops', hero_name_not_before_pct: 15 }, foreshadowing_rules: { min_planted_elements_in_first_35_pct: 3, must_pay_off_in_last_35_pct: true, require_visual_rhyme_ending: true }, do_list: ['string'], dont_list: ['string'] }, null, 1) + '\n```';
  };
  W.parseBlueprint = function (text) {
    var t = String(text || ''), f = t.match(/```json\s*([\s\S]*?)```/), body = f ? f[1] : t, a = body.indexOf('{'), z = body.lastIndexOf('}');
    try { return W.normBlueprint(JSON.parse(body.slice(a, z + 1))) } catch (e) { return null }
  };
  /* the plan Sonnet writes before the script (```plan block) */
  W.plan = function (text) {
    var m = String(text || '').match(/```plan\s*([\s\S]*?)```/) || String(text || '').match(/```json\s*([\s\S]*?)```/); if (!m) return null;
    try { var j = JSON.parse(m[1]); return { planted: (Array.isArray(j.planted) ? j.planted : []).map(function (p) { return { element: String(p.element || p.item || '').slice(0, 60), keyword: String(p.keyword || p.element || '').toLowerCase().split(/[^a-z']+/).filter(function (w) { return w.length > 2 })[0] || '' } }).filter(function (p) { return p.keyword }), hero_name: String(j.hero_name || '').trim(), question: String(j.question || ''), raw: j } } catch (e) { return null }
  };
  /* ---------- lengths by format (short: your cheat sheet; long: minutes at 162 words a minute) ---------- */
  W.LONG = [300, 480, 600, 720, 900].map(function (s) { return { id: 'l' + s, label: fmt(s), words: Math.round(s * W.WPS), use: s <= 300 ? 'Short long-form' : s >= 900 ? 'Deep dive' : 'Standard YouTube video' } });
  W.lengthsFor = function (format) { return format === 'long' ? W.LONG : W.PRESETS };
  W.defaultWords = function (format) { return format === 'long' ? W.LONG[1].words : 328 };
  /* ---------- T01: the story finder, an interactive session in one chat (angles -> 6 stories -> one finished story) ---------- */
  W.suggestPrompt = function (o) {
    o = o || {}; var long = o.format === 'long', n = o.words || W.defaultWords(o.format), T = W.secs(n), topic = String(o.topic || '').trim() || '[TOPIC]';
    var fit = long ? 'a long YouTube video (16:9) of about ' + fmt(T) + ' (' + n + ' words of narration). A story for this length needs enough real events for 3 or 4 turns: a setup, rising trouble, a big turn near the middle, a race or climax, and an ending that lands. It needs a new small question about every minute.'
      : 'a YouTube Short / TikTok (9:16) of about ' + fmt(T) + ' (' + n + ' words of narration). A story for this length is ONE clear question answered fast: one strange fact, one turn, one sharp ending.';
    return 'PROMPT T01 · STORY FINDER (NYENZ LEARN)\n' +
      'We are going to choose ONE story for a narrated NYENZ LEARN video together, in this chat, in 3 rounds. NYENZ LEARN tells true, surprising, visual stories like Zack D. Films: animated, narrated, no talking heads.\n\n' +
      'BROAD TOPIC: ' + topic + '\nTHE VIDEO: ' + fit + '\nKeep this length in mind in every round: only offer stories that fit it.\n\n' +
      'HOW THIS SESSION WORKS (follow it exactly):\n' +
      '- Do ONE round per reply, then STOP and wait for my choice. Never skip a round, never choose for me, never write the script.\n' +
      '- Show the choices as tappable options if you have a tool for that (a choice / poll / ask-the-user widget). If you do not, show a numbered list and end your reply with: "Reply with a number."\n' +
      '- Use web search in every round. Only real, checkable events, with a date and a place. Little-known beats famous. Specific beats general (one event, one person, one object, not an overview).\n' +
      '- Rank everything by how likely it is to get views and be watched to the end: unique, strange, high stakes, easy to show in pictures, and it needs no human voices to tell.\n\n' +
      'ROUND 1 · ANGLES. Research "' + topic + '" and give me 10 angles to look at it from, each with a short label and one line of what kind of stories live there. For example: War, Founding, One person, A clever trick or invention, Weird but true, Disaster, Mystery, Betrayal or crime, Hidden science, Survival. Adapt them to the topic. Say for each one if it has stories that fit ' + fmt(T) + '. Then stop and let me choose.\n\n' +
      'ROUND 2 · SIX STORIES. For the angle I choose, research and give 6 specific true stories that fit ' + fmt(T) + '. For each: a title (60 characters at most); the hook (the first line of the narration: an ultra-specific detail or number); "what the story is about": 3 to 5 sentences in order (the setup, the trouble, the turn, the climax, the ending); the facts (when, where, who); why it will go viral; and why it fits ' + fmt(T) + ' (enough events, or one sharp twist). Then stop and let me choose.\n\n' +
      'ROUND 3 · THE FINISHED STORY. For the story I choose, check the facts again with web search, then reply with ONLY this block, ready to paste into my app:\n```json\n{"chosen_story": {"title": "", "angle": "", "hook": "", "breakdown": "5 to 8 sentences, the whole story in order, with the real details", "key_facts": ["date", "place", "people", "numbers"], "sources": ["links"], "why_viral": "", "length_fit": "why it fits ' + fmt(T) + '"}}\n```\n\n' +
      'Start now with ROUND 1.';
  };
  /* what came back: the finished story (round 3), or a list of stories (round 2) */
  W.parseStory = function (text) {
    var t = String(text || ''), f = t.match(/```(?:json)?\s*([\s\S]*?)```/), body = f ? f[1] : t, a = body.indexOf('{'), z = body.lastIndexOf('}');
    try { var j = JSON.parse(body.slice(a, z + 1)), c = j.chosen_story || (j.title && j.breakdown ? j : null); if (c) return { title: String(c.title || '').slice(0, 90), angle: String(c.angle || '').slice(0, 80), hook: String(c.hook || '').slice(0, 240), breakdown: String(c.breakdown || c.angle_text || '').slice(0, 1600), facts: (Array.isArray(c.key_facts) ? c.key_facts.join(' · ') : String(c.key_facts || c.facts || '')).slice(0, 400), sources: (Array.isArray(c.sources) ? c.sources : []).map(String).slice(0, 8), why: String(c.why_viral || c.why || '').slice(0, 300), fit: String(c.length_fit || '').slice(0, 300) } } catch (e) { }
    return null;
  };
  W.parseSuggestions = function (text) {
    var t = String(text || ''), f = t.match(/```(?:json)?\s*([\s\S]*?)```/), body = f ? f[1] : t, a = body.indexOf('{'), z = body.lastIndexOf('}'), list = null;
    try { var j = JSON.parse(body.slice(a, z + 1)); list = Array.isArray(j) ? j : j.suggestions || j.ideas || null } catch (e) { }
    if (!list) { var a2 = body.indexOf('['), z2 = body.lastIndexOf(']'); try { list = JSON.parse(body.slice(a2, z2 + 1)) } catch (e) { } }
    if (!Array.isArray(list)) { // a plain numbered list
      list = t.split('\n').map(function (l) { var m = l.match(/^\s*(\d+)[.)]\s+\**(.+?)\**\s*$/); return m ? { title: m[2].replace(/\*\*/g, '') } : null }).filter(Boolean);
    }
    return list.map(function (s) { s = typeof s === 'string' ? { title: s } : s || {}; return { title: String(s.title || s.name || '').slice(0, 90), hook: String(s.hook || '').slice(0, 240), angle: String(s.angle || s.summary || '').slice(0, 300), facts: String(s.facts || '').slice(0, 240), why: String(s.why || '').slice(0, 240) } }).filter(function (s) { return s.title }).slice(0, 8);
  };
  W.storyFor = function (topic, s) {
    if (!s) return String(topic || '');
    return 'Broad topic: ' + topic + '\nChosen story: ' + s.title + (s.angle ? '\nThe angle: ' + s.angle : '') + (s.hook ? '\nIdea for the first line: ' + s.hook : '') + (s.breakdown ? '\nWhat the story is about: ' + s.breakdown : '') + (s.facts ? '\nThe facts to check: ' + s.facts : '') + (s.sources && s.sources.length ? '\nSources: ' + s.sources.join(' ') : '') + (s.why ? '\nWhy people watch: ' + s.why : '') + (s.fit ? '\nWhy it fits the length: ' + s.fit : '');
  };
  W.prompt = function (o) {
    o = o || {}; var n = Math.max(60, Math.min(5000, Math.round(o.words || 328))), T = W.secs(n), long = n > 400;
    var bp = o.blueprint || W.BLUEPRINTS[0], five = bp.id === 'nyenz5', lr = bp.language_rules, fr = bp.foreshadowing_rules;
    var beats = W.stepTimes(bp, n).map(function (b) { return b.n + '. ' + (five ? 'Beat ' + b.n + ' — ' : '') + b.name + ' (' + b.from + '–' + b.to + ', about ' + b.words + ' words, intensity ' + b.intensity + '/10): ' + b.what + (/\.$/.test(b.what) ? '' : '.') + (b.constraints && b.constraints.length ? ' ' + b.constraints.join(' ') : '') }).join('\n');
    return 'PROMPT W01 · NARRATION SCRIPT (NYENZ LEARN)\n\n' +
      'Role: You are a viral short-form documentary scriptwriter for an educational storytelling channel called NYENZ LEARN.\n\n' +
      'Task: Rewrite the story below into a high-retention narration script formatted strictly for a Text-To-Speech (TTS) voiceover generator.\n\n' +
      (o.format ? 'Format: ' + (o.format === 'long' ? 'a long YouTube video (16:9)' : 'a YouTube Short / TikTok (9:16)') + '.\n\n' : '') + 'Target Length: Exactly ' + n + ' words (about ' + fmt(T) + ' — the voice reads about 162 words per minute, 2.7 words per second). Count your words before you answer and fix the script if it is more than 10 words off.\n\n' +
      'STEP 0 · RESEARCH FIRST (use web search). If the source is a topic or a short story, research it: the real people, the exact date and place, the real numbers, the science behind it. For a true story use only facts you can confirm; never invent names, numbers or quotes, and if two sources disagree use the most reliable one. For an invented world (a story idea), invent freely but keep the physics believable.\n\n' +
      'Style & Pacing Rules:\n' +
      '1. The Cold Open Hook: Start immediately with a bizarre, ultra-specific physical detail, number, or object (e.g., "Seven degrees Celsius." or "One loose shoelace."). Never start with "Imagine...", "Have you ever...", or "In this video...".\n' +
      '2. Short, Punchy Cadence: Mix very short, dramatic sentences with medium explanatory sentences so the rhythm keeps viewers hooked. Zero fluff or filler words.\n' +
      (five ? '3. Subtle Real-Life Anchor: weave the real date and place into the action early ("January, nineteen ninety-nine. A frozen pond in Michigan."), never announce that it is real.\n' : '3. Grounding: if it is a true story, weave the real date and place into the action early; if it is an invented world, ground it with one concrete, believable physical detail instead.\n') +
      '4. Simple Analogies: Explain any complex science, engineering, or survival mechanic with an everyday comparison woven straight into the sentence ("His brain dropped into battery-saver mode, like a dying phone."), never as a lecture ("Think of a...", "Imagine a...").\n' +
      '5. Visceral Sensory Details: Focus on physical sensations — crushing pressure, freezing cold, roaring fire, ticking clocks, or haunting human moments.\n' +
      '6. The Kicker Ending: End with a chilling moral, ironic twist, or unforgettable golden rule that makes viewers want to rewatch or comment.\n\n' +
      'ANTI-CLICHÉ RULE (strict): Never use meta-commentary such as "This isn\'t a movie", "This actually happened", "Here is the hidden machine", "Here\'s the twist", "Remember this name", "Think of a water filter", "Imagine...", "Did you know", "Fun fact", "Let that sink in". Never include irrelevant textbook trivia or historians\' names ("historians say", "according to"). Just tell the story directly, with raw tension.\n\n' +
      'The Structure: ' + bp.blueprint_name + (bp.archetype_summary ? ' — ' + bp.archetype_summary : '') + '\n(in this order, timed to this length)\n' + beats + '\n' +
      (bp.peak_placement ? 'Peak: at about ' + bp.peak_placement.target_pct + '% (' + fmt(bp.peak_placement.target_pct / 100 * T) + ') — ' + (bp.peak_placement.note || bp.peak_placement.peak_type) + '\n' : '') +
      (bp.hook_templates && bp.hook_templates.length ? 'Hook formulas (fill the blanks; the first 3 seconds must line up what is SEEN, HEARD and READ):\n' + bp.hook_templates.map(function (h) { return '- ' + h.pattern_name + ': ' + h.template }).join('\n') + '\n' : '') +
      (bp.do_list && bp.do_list.length ? 'Do: ' + bp.do_list.join(' · ') + '\n' : '') + (bp.dont_list && bp.dont_list.length ? "Don't: " + bp.dont_list.join(' · ') + '\n' : '') + '\n' +
      'Story Mechanics (always):\n' +
      '- Planted early, paid off later: every tool, escape route, skill, saying or person that matters at the end must appear in the first 35% of the script' + (fr.min_planted_elements_in_first_35_pct ? ' (at least ' + fr.min_planted_elements_in_first_35_pct + ' such elements)' : '') + ' and pay off in the last 35%. Nothing at the end may come from nowhere.\n' +
      '- Open one loop early (a question or an omen) and close it after the midpoint.\n' +
      '- The first plan or warning fails; that failure forces the payoff.\n' +
      '- Most sentences ' + lr.sentence_word_range[0] + ' to ' + lr.sentence_word_range[1] + ' words. At turns use 1 to 3 word fragments with a time or distance ("Noon." "Three miles." "Hours early."); at shocks use dead stops ("I screamed. Nobody heard me."). Sentences get SHORTER as tension rises.' + (lr.use_triads_for_scale ? ' Use lists of three for scale ("every family, every kid, every grandma").' : '') + '\n' +
      (lr.opening_tense ? '- Tense: ' + lr.opening_tense + ' for the opening, ' + String(lr.story_tense).replace(/_/g, ' ') + ' for the story, ' + lr.closing_tense + ' for the closing line.\n' : '') +
      (lr.hero_name_not_before_pct ? "- Do not name the hero before " + lr.hero_name_not_before_pct + "% of the script.\n" : '') +
      (fr.require_visual_rhyme_ending ? '- The last line mirrors the first line or the opening rule (a visual rhyme).\n' : '') +
      '- Concrete, visual words (objects, places, actions) instead of abstract adjectives.\n\n' +
      'STEP 1 · PLAN BEFORE WRITING. First write a ```plan code block (JSON) with: "question" (the one question the video answers), "rule_and_deadline" (if any), "planted": [{"element", "keyword" (one word that appears in both places), "planted_at" (which step), "paid_off_at"}], "open_loop", "failed_first_attempt", "peak" {"what", "at_pct"}, "hero_name" (or ""), "step_words" (words per step). Then write the script to that plan.\n\n' +
      'Lessons from Zack D. Films (the most-watched short story channel):\n' +
      '- Start when something is already happening or going wrong. No warm-up, no greeting, no "today we will".\n' +
      '- Ask one clear question early and answer it by the end; end where the curiosity ends, so people rewatch instead of leaving.\n' +
      '- Every sentence must do one job: raise a question, reveal something, or move the story forward. Delete any sentence that does none.\n' +
      '- Build the story as a chain of small developments, each one causing the next ("so", "but", "then" — not "and then, and then").\n' +
      '- Write for pictures: every sentence describes something that can be shown on screen (an object, an action, a place, a number changing), because the video changes picture about once a second and must match the words.\n' +
      '- Plain words an international audience understands at first hearing. One idea per sentence.\n' +
      (long ? '- This is a longer video: add a small new question (a re-hook) about every 45 to 60 seconds so the viewer always has a reason to keep watching.\n- The voice is made in parts of about two and a half minutes (free voices spoil on long texts), so end a paragraph at a natural pause roughly every 400 words, and never end a paragraph in the middle of a thought.\n' : '') + '\n' +
      'Strict TTS Formatting Rules:\n' +
      '- Output ONLY clean, standard paragraphs (start a new paragraph at each beat; the app cuts the video into parts at paragraph breaks).\n' +
      '- NO timestamps, NO [Visual cues], NO sound effect tags, NO narrator labels, NO headings, and NO bolding/asterisks.\n' +
      '- Spell out tricky numbers, symbols, and seat codes so an AI voice reads them smoothly (write "seat three B" not "3B", "two hundred and twenty-eight" not "228", "degrees Celsius" not "°C", "percent" not "%"). No digits at all.\n' +
      '- Use periods and em-dashes (—) to force natural dramatic pauses. AI voices pause about twice as long at a period as at a comma; use a period or an ellipsis (...) where a moment must land. To stress a key word, give it its own short sentence ("Every instinct says warm him up. Wrong.").\n\n' +
      'Before you answer, check: exact word count (within 10 of ' + n + '), every step in order with its word budget, every planted element in the first 35% AND the last 35%, the peak where it belongs, a cold open, ' + (five ? 'a real-life anchor, at least one everyday comparison, ' : '') + 'a kicker ending, no digits, no tags.\n\n' +
      'Reply with exactly two code blocks: first the ```plan block, then the script only inside one ```text code block. After them write one line: "Words: <the number>".\n\n' +
      (o.twin ? 'THE OTHER VERSION: this story already has a ' + (o.twin.format === 'long' ? 'long' : 'short') + ' version (its script is below). Tell the SAME story with the same people, places, objects and facts, so the same drawings are reused' + (o.twin.names && (o.twin.names.cast.length || o.twin.names.assets.length) ? ' (already drawn: ' + o.twin.names.cast.concat(o.twin.names.assets).join(', ') + ')' : '') + '. ' + (o.format === 'long' ? 'This long version goes deeper: more of the real events, the mechanism and the people, re-hooks along the way.' : 'This short version keeps only the strongest question, the turn and the ending; cut everything else.') + ' Write it fresh for this length; do not copy whole sentences.\n\nTHE OTHER VERSION\'S SCRIPT:\n' + String(o.twin.script).trim().slice(0, 20000) + '\n\n' : '') +
      'Source Story:\n' + (String(o.story || '').trim() || '[PASTE YOUR TEXT OR TRANSCRIPT HERE]');
  };

  /* take the script out of a reply, whatever the model wrapped around it */
  W.clean = function (text) {
    var t = String(text || '').replace(/\r/g, '');
    var f = t.match(/```(?:text|txt)\s*\n([\s\S]*?)```/) || t.replace(/```(?:plan|json)\s*[\s\S]*?```/g, '').match(/```(?:markdown|md)?\s*\n([\s\S]*?)```/); if (f) t = f[1]; else t = t.replace(/```(?:plan|json)\s*[\s\S]*?```/g, '');
    var lines = t.split('\n').filter(function (l) {
      var s = l.trim();
      if (/^(here('| i)s|sure[,!]|certainly|below is|this script)\b/i.test(s) && /script|version|narration/i.test(s) && s.length < 160) return false;
      if (/^(word ?count|words)\s*[:=]\s*\d+/i.test(s)) return false;
      if (/^(#+\s|---+$|\*\*\*+$)/.test(s)) return false;
      if (/^\(?(approx(imately)?|about)?\s*\d+\s*words\)?\.?$/i.test(s)) return false;
      return true;
    });
    t = lines.join('\n').replace(/\*\*(.*?)\*\*/g, '$1').replace(/(^|\s)\*(\S[^*]*?)\*(?=\s|[.,!?]|$)/g, '$1$2').replace(/__(.*?)__/g, '$1');
    return t.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  };
  function words(t) { return String(t || '').trim().split(/\s+/).filter(function (w) { return /[A-Za-z0-9]/.test(w) }) }
  function sentences(t) { return String(t || '').replace(/\n+/g, ' ').split(/(?<=[.!?…])\s+(?=[A-Z"“‘'(])/).map(function (s) { return s.trim() }).filter(function (s) { return words(s).length }) }
  W.words = words; W.sentences = sentences;
  var MONTHS = /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i, YEARS = /\b(nineteen|two thousand|twenty)[- ](\w+)/i;
  /* ---------- voice parts: long scripts are voiced in pieces (many free voices spoil after a few minutes) ---------- */
  W.voiceParts = function (script, maxWords) {
    maxWords = Math.max(5, maxWords || 405);
    var paras = String(script || '').split(/\n\s*\n/).map(function (p) { return p.trim() }).filter(function (p) { return words(p).length }), out = [], cur = [], n = 0;
    function flush() { if (cur.length) { out.push(cur.join('\n\n')); cur = []; n = 0 } }
    paras.forEach(function (p) {
      var pw = words(p).length;
      if (pw > maxWords) { // a very long paragraph: cut it at sentence ends
        flush(); var buf = [], bn = 0;
        sentences(p).forEach(function (s) { var sw = words(s).length; if (bn && bn + sw > maxWords) { out.push(buf.join(' ')); buf = []; bn = 0 } buf.push(s); bn += sw });
        if (buf.length) { cur = [buf.join(' ')]; n = bn } return;
      }
      if (n && n + pw > maxWords) flush();
      cur.push(p); n += pw;
    });
    flush();
    var at = 0;
    return out.map(function (t, i) { var wn = words(t).length, r = { n: i + 1, text: t, words: wn, from: fmt(at / W.WPS), to: fmt((at + wn) / W.WPS) }; at += wn; return r });
  };
  /* the guide as checks: ok = PASS, warn = worth a look, bad = fix it */
  W.check = function (script, target, opts) {
    opts = opts || {}; var bp = opts.blueprint || W.BLUEPRINTS[0], five = bp.id === 'nyenz5', plan = opts.plan || null;
    var t = String(script || ''), n = words(t).length, S = sentences(t), lines = [];
    function add(level, label, val) { lines.push({ level: level, label: label, val: val }) }
    var diff = n - target;
    add(Math.abs(diff) <= 10 ? 'ok' : Math.abs(diff) <= 30 ? 'warn' : 'bad', 'Length: ' + target + ' words (within 10)', n + ' words · about ' + fmt(W.secs(n)));
    var first = S[0] || '';
    var badOpen = /^(imagine|have you ever|in this video|today|hey|hi|welcome|did you know|so,)/i.test(first.trim());
    add(badOpen ? 'bad' : words(first).length <= 10 ? 'ok' : 'warn', 'Cold open: a short, specific first line (not "Imagine", "Have you ever", "In this video")', '"' + first.slice(0, 60) + (first.length > 60 ? '…' : '') + '"');
    var tags = t.match(/\[[^\]]*\]|\(\s*(sfx|music|sound|visual|cut|pause)[^)]*\)|\b\d{1,2}:\d{2}\b|^\s*(narrator|voice ?over|vo|host)\s*:|\*|#|\bSFX\b/gim);
    add(tags ? 'bad' : 'ok', 'No tags: timestamps, [visual cues], sound tags, labels, bold', tags ? tags.slice(0, 3).join(' ') : 'none');
    var digits = t.match(/\d+(?:[.,]\d+)?/g), syms = t.match(/[%°$€£&@\/+=#]/g);
    add(digits || syms ? 'bad' : 'ok', 'Numbers and symbols spelled out for the voice', digits || syms ? (digits || []).concat(syms || []).slice(0, 4).join(' ') : 'all spelled out');
    var lens = S.map(function (s) { return words(s).length }), shortN = lens.filter(function (x) { return x <= 6 }).length, longN = lens.filter(function (x) { return x >= 12 }).length, avg = lens.length ? lens.reduce(function (a, b) { return a + b }, 0) / lens.length : 0, maxL = Math.max.apply(null, lens.concat([0]));
    add(shortN >= Math.max(2, S.length * .15) && longN >= 1 && avg <= 16 ? 'ok' : 'warn', 'Punchy rhythm: short dramatic lines mixed with medium ones', shortN + ' short, ' + longN + ' medium-long, average ' + avg.toFixed(1) + ' words');
    add(maxL <= 30 ? 'ok' : 'warn', 'No sentence too long for one breath (30 words)', 'longest ' + maxL + ' words');
    var paras = t.split(/\n\s*\n/).filter(function (p) { return words(p).length }).length;
    add(paras >= 3 ? 'ok' : 'warn', 'Clean paragraphs (one per beat; parts start at blank lines)', paras + ' paragraphs');
    var W2 = words(t).map(function (x) { return x.toLowerCase().replace(/[^a-z']/g, '') });
    var sorted = lens.slice().sort(function (a, b) { return a - b }), med = sorted.length ? sorted[sorted.length >> 1] : 0, wr = bp.language_rules.sentence_word_range;
    add(med >= wr[0] && med <= wr[1] ? 'ok' : 'warn', 'Most sentences ' + wr[0] + ' to ' + wr[1] + ' words (the middle sentence)', 'middle ' + med + ' words');
    var cut = 0, acc = 0, firstHalf = [], race = []; S.forEach(function (s2, i) { var at = acc / Math.max(1, n); acc += lens[i]; if (at < .45) firstHalf.push(lens[i]); else if (at >= .6 && at < .92) race.push(lens[i]) });
    var avgA = firstHalf.length ? firstHalf.reduce(function (a, b) { return a + b }, 0) / firstHalf.length : 0, avgB = race.length ? race.reduce(function (a, b) { return a + b }, 0) / race.length : 0;
    if (race.length >= 3) add(avgB <= avgA + .5 ? 'ok' : 'warn', 'Sentences get shorter as tension rises (the race vs the start)', avgB.toFixed(1) + ' vs ' + avgA.toFixed(1) + ' words');
    if (plan && plan.planted.length) {
      var e35 = W2.slice(0, Math.ceil(n * .35)), l35 = W2.slice(Math.floor(n * .65)), miss = [];
      plan.planted.forEach(function (p) { var kw = p.keyword, hit = function (arr) { return arr.some(function (w) { return w === kw || w === kw + 's' || w + 's' === kw }) }; if (!hit(e35) || !hit(l35)) miss.push(p.element + (hit(e35) ? ' (not paid off)' : ' (not planted early)')) });
      add(miss.length ? 'bad' : 'ok', 'Planted early, paid off later (first 35% and last 35%)', miss.length ? miss.join(', ') : plan.planted.length + ' elements');
      var need = bp.foreshadowing_rules.min_planted_elements_in_first_35_pct; if (need) add(plan.planted.length >= need ? 'ok' : 'warn', 'At least ' + need + ' planted elements', plan.planted.length + ' planned');
    } else add('warn', 'Story plan found (for the planted-early checks)', 'no ```plan block in the reply');
    var hp = bp.language_rules.hero_name_not_before_pct;
    if (hp && plan && plan.hero_name) { var hn = plan.hero_name.toLowerCase().split(/\s+/)[0].replace(/[^a-z']/g, ''), at2 = W2.indexOf(hn); add(at2 < 0 || at2 / Math.max(1, n) * 100 >= hp ? 'ok' : 'bad', 'Hero not named before ' + hp + '%', at2 < 0 ? 'not named' : 'named at ' + Math.round(at2 / n * 100) + '%') }
    var early = words(t).slice(0, Math.ceil(n * .35)).join(' ');
    if (five) add(MONTHS.test(early) || YEARS.test(early) ? 'ok' : 'warn', 'Real-life anchor early (the date and place, woven in)', MONTHS.test(early) || YEARS.test(early) ? 'date found' : 'no date in the first third');
    if (five) add(/\blike (a|an|the|your|when|trying)\b|\bas if\b|\bthe same way\b|\bjust like\b/i.test(t) ? 'ok' : 'warn', 'At least one everyday comparison (analogy)', /\blike (a|an|the|your)\b|\bjust like\b|\bas if\b|\bthe same way\b/i.test(t) ? 'found' : 'none found');
    var last = S[S.length - 1] || '';
    add(words(last).length <= 14 ? 'ok' : 'warn', 'Kicker ending: a short, quotable last line', '"' + last.slice(0, 60) + (last.length > 60 ? '…' : '') + '"');
    add(/—|\.\.\.|…/.test(t) ? 'ok' : 'warn', 'Dramatic pauses with em-dashes or ellipses', (t.match(/—|\.\.\.|…/g) || []).length + ' found');
    var cl = /this (isn'?t|is not) a movie|this (actually|really) happened|here(?:'s| is) the (hidden|twist|catch|thing|kicker|crazy part)|remember this name|think of (a|an|it)|\bimagine\b|did you know|fun fact|let that sink in|buckle up|historians?\b|according to|scholars? (say|believe)|in this story/i.exec(t);
    add(cl ? 'bad' : 'ok', 'No clichés or meta-commentary ("This isn\'t a movie", "Think of…", historians)', cl ? '"' + cl[0] + '"' : 'none');
    var cta = /subscribe|like and|comment below|follow for more|in this video|let'?s dive|smash that/i.exec(t);
    add(cta ? 'bad' : 'ok', 'No channel talk ("subscribe", "in this video", "let\'s dive in")', cta ? '"' + cta[0] + '"' : 'none');
    var bad = lines.filter(function (l) { return l.level === 'bad' }).length, warn = lines.filter(function (l) { return l.level === 'warn' }).length;
    return { lines: lines, words: n, secs: W.secs(n), bad: bad, warn: warn, pass: !bad };
  };
})();
