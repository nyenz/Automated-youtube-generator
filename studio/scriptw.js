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

  W.prompt = function (o) {
    o = o || {}; var n = Math.max(60, Math.min(3000, Math.round(o.words || 328))), T = W.secs(n), long = n > 400;
    var beats = W.beatTimes(n).map(function (b) { return b.n + '. Beat ' + b.n + ' — ' + b.name + ' (' + b.from + '–' + b.to + '): ' + b.what + '.' }).join('\n');
    return 'PROMPT W01 · NARRATION SCRIPT (NYENZ LEARN)\n\n' +
      'Role: You are a viral short-form documentary scriptwriter for an educational storytelling channel called NYENZ LEARN.\n\n' +
      'Task: Rewrite the story below into a high-retention narration script formatted strictly for a Text-To-Speech (TTS) voiceover generator.\n\n' +
      'Target Length: Exactly ' + n + ' words (about ' + fmt(T) + ' — the voice reads about 162 words per minute, 2.7 words per second). Count your words before you answer and fix the script if it is more than 10 words off.\n\n' +
      'STEP 0 · RESEARCH FIRST (use web search). If the source is a topic or a short story, research it: the real people, the exact date and place, the real numbers, the science behind it. Use only facts you can confirm; never invent names, numbers or quotes. True stories beat made-up ones. If two sources disagree, use the most reliable one.\n\n' +
      'Style & Pacing Rules:\n' +
      '1. The Cold Open Hook: Start immediately with a bizarre, ultra-specific physical detail, number, or object (e.g., "Seven degrees Celsius." or "One loose shoelace."). Never start with "Imagine...", "Have you ever...", or "In this video...".\n' +
      '2. Short, Punchy Cadence: Mix very short, dramatic sentences with medium explanatory sentences so the rhythm keeps viewers hooked. Zero fluff or filler words.\n' +
      '3. Subtle Real-Life Anchor: Ground the story naturally early on ("This isn\'t a movie. It actually happened on [Date] in [Location].").\n' +
      '4. Simple Analogies: Explain any complex science, engineering, or survival mechanic using an everyday comparison (e.g., comparing a freezing brain to a smartphone dropping into battery-saver mode).\n' +
      '5. Visceral Sensory Details: Focus on physical sensations — crushing pressure, freezing cold, roaring fire, ticking clocks, or haunting human moments.\n' +
      '6. The Kicker Ending: End with a chilling moral, ironic twist, or unforgettable golden rule that makes viewers want to rewatch or comment.\n\n' +
      'The 5-Beat Structure (in this order, timed to this length):\n' + beats + '\n\n' +
      'Lessons from Zack D. Films (the most-watched short story channel):\n' +
      '- Start when something is already happening or going wrong. No warm-up, no greeting, no "today we will".\n' +
      '- Ask one clear question early and answer it by the end; end where the curiosity ends, so people rewatch instead of leaving.\n' +
      '- Every sentence must do one job: raise a question, reveal something, or move the story forward. Delete any sentence that does none.\n' +
      '- Build the story as a chain of small developments, each one causing the next ("so", "but", "then" — not "and then, and then").\n' +
      '- Write for pictures: every sentence describes something that can be shown on screen (an object, an action, a place, a number changing), because the video changes picture about once a second and must match the words.\n' +
      '- Plain words an international audience understands at first hearing. One idea per sentence.\n' +
      (long ? '- This is a longer video: add a small new question (a re-hook) about every 45 to 60 seconds so the viewer always has a reason to keep watching.\n' : '') + '\n' +
      'Strict TTS Formatting Rules:\n' +
      '- Output ONLY clean, standard paragraphs (start a new paragraph at each beat; the app cuts the video into parts at paragraph breaks).\n' +
      '- NO timestamps, NO [Visual cues], NO sound effect tags, NO narrator labels, NO headings, and NO bolding/asterisks.\n' +
      '- Spell out tricky numbers, symbols, and seat codes so an AI voice reads them smoothly (write "seat three B" not "3B", "two hundred and twenty-eight" not "228", "degrees Celsius" not "°C", "percent" not "%"). No digits at all.\n' +
      '- Use periods and em-dashes (—) to force natural dramatic pauses. AI voices pause about twice as long at a period as at a comma; use a period or an ellipsis (...) where a moment must land. To stress a key word, give it its own short sentence ("Every instinct says warm him up. Wrong.").\n\n' +
      'Before you answer, check: exact word count (within 10 of ' + n + '), the 5 beats in order, a cold open, a real-life anchor, at least one everyday comparison, a kicker ending, no digits, no tags.\n\n' +
      'Reply with the script only, inside one ```text code block. After the code block write one line: "Words: <the number>".\n\n' +
      'Source Story:\n' + (String(o.story || '').trim() || '[PASTE YOUR TEXT OR TRANSCRIPT HERE]');
  };

  /* take the script out of a reply, whatever the model wrapped around it */
  W.clean = function (text) {
    var t = String(text || '').replace(/\r/g, '');
    var f = t.match(/```(?:text|txt|markdown|md)?\s*\n([\s\S]*?)```/); if (f) t = f[1];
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
  /* the guide as checks: ok = PASS, warn = worth a look, bad = fix it */
  W.check = function (script, target) {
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
    var early = words(t).slice(0, Math.ceil(n * .35)).join(' ');
    add(MONTHS.test(early) || YEARS.test(early) || /actually happened|this isn'?t a movie|true story|in \w+ of|real/i.test(early) ? 'ok' : 'warn', 'Real-life anchor early (when and where it happened)', MONTHS.test(early) || YEARS.test(early) ? 'date found' : /actually happened|isn'?t a movie|true story/i.test(early) ? 'anchor line found' : 'no date or place in the first third');
    add(/\blike (a|an|the|your|when|trying)\b|\bas if\b|\bimagine (a|your)\b|\bthink of\b|\bthe same way\b|\bjust like\b/i.test(t) ? 'ok' : 'warn', 'At least one everyday comparison (analogy)', /\blike (a|an|the|your)\b|\bjust like\b|\bthink of\b|\bas if\b|\bthe same way\b/i.test(t) ? 'found' : 'none found');
    var last = S[S.length - 1] || '';
    add(words(last).length <= 14 ? 'ok' : 'warn', 'Kicker ending: a short, quotable last line', '"' + last.slice(0, 60) + (last.length > 60 ? '…' : '') + '"');
    add(/—|\.\.\.|…/.test(t) ? 'ok' : 'warn', 'Dramatic pauses with em-dashes or ellipses', (t.match(/—|\.\.\.|…/g) || []).length + ' found');
    var cta = /subscribe|like and|comment below|follow for more|in this video|let'?s dive|smash that/i.exec(t);
    add(cta ? 'bad' : 'ok', 'No channel talk ("subscribe", "in this video", "let\'s dive in")', cta ? '"' + cta[0] + '"' : 'none');
    var bad = lines.filter(function (l) { return l.level === 'bad' }).length, warn = lines.filter(function (l) { return l.level === 'warn' }).length;
    return { lines: lines, words: n, secs: W.secs(n), bad: bad, warn: warn, pass: !bad };
  };
})();
