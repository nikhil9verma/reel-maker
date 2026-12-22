#!/usr/bin/env node
/**
 * Script / audio / visual sync QA. Fails the reel when what is SHOWN does not match what is SAID.
 *
 * Usage: node scripts/qa_sync.mjs <reelId> [--strict] [--static] [--asr reels/<id>/asr.json] [--json out.json] [--quiet]
 *        (--static, or no words.json yet: checks the storyboard alone with estimated timing)
 *
 * Checks (FAIL = exit code 1, WARN = printed; --strict turns WARN into FAIL):
 *   transcript  storyboard narration vs words.json (the timed transcript of the real audio)       FAIL
 *   asr         numbers in the raw speech-to-text of the audio vs the script (with --asr)        FAIL
 *   cues        every onWord cue resolves inside its scene (else the visual fires at a guess)    FAIL
 *   cut         no spoken word crosses a scene cut (scene timing follows the narration)           FAIL
 *   number      every number / year / day shown on screen is spoken while it is on screen      FAIL
 *   month       every month shown on screen is spoken while it is on screen                       FAIL
 *   unit        "3 KM" on screen vs "two miles" in the audio                                       FAIL
 *   hidden      a component default puts a date or number on screen that the script never set    FAIL
 *   name        names / places / words shown on screen that the narration never says             WARN
 *   visual      the narration names a thing (plane, Amazon, rain, ship...) that nothing shows    WARN
 *   daynight    the narration says night but the scene is daylight (or the reverse)              WARN
 *   sparse      a scene has fewer than 3 story elements (characters, objects, crowds, map)     WARN
 *
 * A text element can carry  "qa": "why this is deliberate"  to waive its findings (they are listed as WAIVED).
 * Reads timing from scripts/resolve.mjs without writing timeline.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, args, norm, readJson, reelDir, spoken, tokens, writeJson} from './lib.mjs';
import {resolve} from './resolve.mjs';

const DRESSING = readJson(path.join(ROOT, 'src/brand/dressing.json'));

// ---------------------------------------------------------------- numbers in words and digits
const ONES = Object.fromEntries('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ').map((w, i) => [w, i]));
const TENS = Object.fromEntries('twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').map((w, i) => [w, (i + 2) * 10]));
const ORDS = {first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, thirteenth: 13, fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17, eighteenth: 18, nineteenth: 19, twentieth: 20, thirtieth: 30, fortieth: 40, fiftieth: 50, hundredth: 100, thousandth: 1000};
const SCALES = {hundred: 100, thousand: 1000, million: 1e6, billion: 1e9};
const MISC = {dozen: 12, dozens: 12, twice: 2, once: 1, single: 1, lone: 1, half: 0.5};
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const MONTH_OF = (w) => {
  const n = norm(w).replace(/'/g, '');
  if (n.length < 3) return undefined;
  const i = n === 'sept' ? 8 : MONTHS.findIndex((m) => m === n || (n.length === 3 && m.startsWith(n)));
  return i < 0 ? undefined : MONTHS[i];
};
const UNIT = (w) => {
  const n = norm(w ?? '').replace(/'/g, '');
  if (/^(km|kms|kilometres?|kilometers?)$/.test(n)) return 'km';
  if (/^(mi|miles?)$/.test(n)) return 'mile';
  if (/^(m|metres?|meters?)$/.test(n)) return 'm';
  if (/^(ft|feet|foot)$/.test(n)) return 'ft';
  if (/^(days?)$/.test(n)) return 'day';
  if (/^(years?|yrs?)$/.test(n)) return 'year';
  if (/^(hours?|hrs?|h)$/.test(n)) return 'hour';
  if (/^(minutes?|mins?)$/.test(n)) return 'minute';
  if (/^(seconds?|secs?)$/.test(n)) return 'second';
  if (/^(percent|per|%)$/.test(n)) return '%';
  if (/^(degrees?|°)$/.test(n)) return 'deg';
  if (/^(tons?|tonnes?|kg|kilos?|pounds?|lbs?)$/.test(n)) return 'mass';
  return undefined;
};
const wordNum = (w) => {
  const n = norm(w).replace(/'/g, '');
  if (n in ONES) return {v: ONES[n], kind: 'one'};
  if (n in TENS) return {v: TENS[n], kind: 'ten'};
  if (n in ORDS) return {v: ORDS[n], kind: 'ord'};
  if (n in SCALES) return {v: SCALES[n], kind: 'scale'};
  if (n === 'oh' || n === 'o') return {v: 0, kind: 'oh'};
  return undefined;
};
const digitNum = (raw) => {
  const s = raw.replace(/[’‘]/g, "'");
  let m = s.match(/^'(\d{2})s?$/); // '62 -> 62 / 1962
  if (m) return {vals: [Number(m[1]), 1900 + Number(m[1])]};
  m = s.match(/^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(st|nd|rd|th|s)?(km|mi|m|ft|kg|%|°c?|°f?)?$/i);
  if (!m) return undefined;
  const v = Number(m[1].replace(/,/g, '') + (m[2] ? '.' + m[2] : ''));
  return {vals: [v], unit: m[4] ? UNIT(m[4].replace(/°.*/, '°')) ?? (m[4].startsWith('°') ? 'deg' : undefined) : undefined};
};

/** Split text into word pieces (hyphens split: "seventeen-year-old" -> seventeen year old), keeping each piece's source index. */
function pieces(list) {
  const out = [];
  list.forEach((w, idx) => {
    const src = String(w.text ?? w).replace(/(\d),(\d{3})/g, '$1$2').replace(/(\d),(\d{3})/g, '$1$2');
    for (const p of src.split(/[-–—/|·•,:;()"“”~≈]+|\s+/)) {
      const clean = p.replace(/^[^\p{L}\p{N}'’°%]+|[^\p{L}\p{N}°%]+$/gu, '');
      if (clean) out.push({p: clean, idx});
    }
  });
  return out;
}

/** Numbers in a token stream: [{vals:[...], unit, idx}] (idx = source word index). Handles "nineteen seventy-one", "two thousand and two", "ninety-two", "1,000", "'62", "9th". */
export function numbersIn(list) {
  const ps = pieces(list);
  const out = [];
  for (let i = 0; i < ps.length; i++) {
    const d = digitNum(ps[i].p);
    if (d) {
      out.push({vals: d.vals, unit: d.unit ?? UNIT(ps[i + 1]?.p) ?? (UNIT(ps[i + 1]?.p) === undefined && /^(old)$/i.test(ps[i + 2]?.p ?? '') ? 'year' : undefined), idx: ps[i].idx, text: ps[i].p});
      continue;
    }
    const lw = norm(ps[i].p);
    if (lw === 'none' || lw === 'nobody' || ((lw === 'not' || lw === 'no') && /^(one|single)$/i.test(ps[i + 1]?.p ?? '')) || (lw === 'not' && /^a$/i.test(ps[i + 1]?.p ?? '') && /^single$/i.test(ps[i + 2]?.p ?? ''))) {
      out.push({vals: [0], idx: ps[i].idx, text: ps.slice(i, i + (lw === 'none' || lw === 'nobody' ? 1 : 2)).map((x) => x.p).join(' ')});
      if (lw === 'not' || lw === 'no') i += /^a$/i.test(ps[i + 1]?.p ?? '') ? 2 : 1;
      continue;
    }
    if (/^(first|second|seconds)$/i.test(ps[i].p) && !/^\d/.test(ps[i - 1]?.p ?? '')) continue; // "first strike", "a second" are not counts
    const misc = MISC[norm(ps[i].p)];
    if (misc !== undefined && misc >= 1) {
      out.push({vals: [misc], unit: UNIT(ps[i + 1]?.p), idx: ps[i].idx, text: ps[i].p, soft: true});
      continue;
    }
    if (!wordNum(ps[i].p) || wordNum(ps[i].p).kind === 'oh') continue;
    // collect a run of number words ("and" allowed inside), and "a hundred"
    let j = i;
    const run = [];
    while (j < ps.length) {
      const wn = wordNum(ps[j].p);
      if (wn) run.push(wn);
      else if (norm(ps[j].p) === 'point' && run.length && wordNum(ps[j + 1]?.p ?? '')?.kind === 'one') {
        run.push({v: wordNum(ps[j + 1].p).v / 10, kind: 'dec'});
        j += 2;
        continue;
      } else if (norm(ps[j].p) === 'and' && run.length && wordNum(ps[j + 1]?.p ?? '')) {
        /* skip */
      } else break;
      if (wn?.kind === 'ord') {
        j++;
        break;
      }
      j++;
    }
    const vals = new Set();
    // standard reading
    let total = 0;
    let cur = 0;
    for (const r of run) {
      if (r.kind === 'scale') {
        cur = (cur || 1) * r.v;
        if (r.v >= 1000) {
          total += cur;
          cur = 0;
        }
      } else cur += r.v;
    }
    vals.add(total + cur);
    // year reading: "nineteen seventy one" / "nineteen oh five" / "twenty twenty"
    const groups = [];
    for (const r of run) {
      if (r.kind === 'scale') {
        groups.length = 0;
        break;
      }
      const last = groups[groups.length - 1];
      if (last && last.open && r.kind !== 'ten' && r.v < 10) {
        last.v += r.v;
        last.open = false;
      } else groups.push({v: r.v, open: r.kind === 'ten' || r.kind === 'oh'});
    }
    if (groups.length === 2 && groups[0].v >= 10 && groups[0].v <= 20) vals.add(groups[0].v * 100 + groups[1].v);
    if (groups.length >= 2 && !run.some((r) => r.kind === 'dec')) groups.forEach((g) => vals.add(g.v)); // "ten forty-five" also says 10 and 45; "one fiftieth" says 1 and 50
    const unit = UNIT(ps[j]?.p) ?? (norm(ps[j]?.p ?? '') === 'year' && norm(ps[j + 1]?.p ?? '') === 'old' ? 'year' : undefined);
    out.push({vals: [...vals], unit, idx: ps[i].idx, text: ps.slice(i, j).map((x) => x.p).join(' ')});
    i = j - 1;
  }
  return out;
}

// ---------------------------------------------------------------- what each element puts on screen
/** Text a component shows when the storyboard gives none (keep in sync with src/components). */
const DEFAULT_TEXT = {
  calendar: (o) => [o.variant ?? 'YEAR', o.text ?? '1925|1935'],
  stationsign: (o) => [o.text ?? 'SHIBUYA'],
  pedestal: (o) => [o.text ?? 'HACHIKO'],
  gnomon: (o) => [o.text ?? '7°'],
  diagram: (o) => [o.text ?? '7.2°', 'SYENE', 'ALEXANDRIA'],
  chart: (o) => [o.text ?? 'VALUE OF GOLD|CAIRO'],
  grave: (o) => [o.text ?? 'R.I.P.'],
  coin: (o) => [o.text ?? '$'],
  thermometer: (o) => [`${o.text ?? 50}°`],
  warnscreen: (o) => [o.text ?? 'LAUNCH', 'USA', 'USSR', 'OKO'],
  console: () => ['OKO'],
  endurance: () => ['ENDURANCE'],
  newspaper: (o) => {
    const v = o.variant ?? '';
    const head = v === 'telegram' ? 'TELEGRAM' : v === 'order' ? 'ORDERS' : v === 'news' ? 'NEWS · 2002' : v.startsWith('header:') ? v.slice(7) : 'THE DAILY WORLD';
    return [head, o.text ?? ''];
  },
};
const HIDDEN_DEFAULTS = new Set(['calendar', 'newspaper']); // defaults that carry dates

function screenTexts(scene) {
  const els = [];
  const T = scene.t;
  const add = (what, parts, at, until, extra = {}) => {
    const texts = parts.filter((x) => x !== undefined && x !== null && String(x).trim() !== '').map(String);
    if (texts.length) els.push({what, texts, at: at ?? scene.start, until: Math.max(at ?? scene.start, until ?? scene.end), ...extra});
  };
  (scene.labels ?? []).forEach((l, j) => {
    const at = T[`label:${j}`];
    add(`label ${j + 1}`, [l.kicker], at, at + (l.hold ?? 2.4) + 0.3, {qa: l.qa, kicker: true});
    add(`label ${j + 1}`, [l.title], at, at + (l.hold ?? 2.4) + 0.3, {qa: l.qa});
  });
  if (scene.stamp) {
    add('stamp', [scene.stamp.text], T.stamp, scene.end, {qa: scene.stamp.qa});
    add('stamp', [scene.stamp.sub], T.stamp, scene.end, {qa: scene.stamp.qa, kicker: true});
  }
  if (scene.punch) add('punch', [scene.punch.text], T.punch, T.punch + (scene.punch.hold ?? 1.1), {qa: scene.punch.qa});
  if (scene.endCard) {
    add('end card', [scene.endCard.title], T.endcard, scene.end, {qa: scene.endCard.qa});
    add('end card', [scene.endCard.sub], T.endcard, scene.end, {qa: scene.endCard.qa, kicker: true});
  }
  (scene.objects ?? []).forEach((o, j) => {
    const at = T[`obj:${j}`] ?? scene.start;
    const def = DEFAULT_TEXT[o.kind];
    if (def) {
      const parts = def(o);
      const defaulted = o.text === undefined && HIDDEN_DEFAULTS.has(o.kind);
      add(`object ${o.kind}`, parts, at, scene.end, {qa: o.qa, defaulted});
    } else if (o.text) add(`object ${o.kind}`, [o.text], at, scene.end, {qa: o.qa});
  });
  (scene.map?.markers ?? []).forEach((m, j) => add('map marker', [m.label], T[`marker:${j}`], scene.end, {qa: m.qa}));
  (scene.map?.land ?? []).forEach((l) => add('map land', [l.label], scene.start, scene.end));
  if (scene.background?.kind === 'office') {
    const cal = scene.background.color;
    add('office calendar', cal ? cal.split('|') : ['AUG', '9'], scene.start, scene.end, {defaulted: !cal});
  }
  return els;
}

// ---------------------------------------------------------------- visual coverage lexicon
const LEX = [
  {re: /\b(planes?|aircraft|airliner|airplane|bombers?|flight|jet)\b/, any: ['obj:plane', 'obj:flyer', 'obj:jet', 'obj:airliner'], what: 'a plane'},
  {re: /\b(lightning)\b/, any: ['obj:lightning'], what: 'lightning'},
  {re: /\b(storm|thunderstorm|thunder)\b/, any: ['obj:stormclouds', 'obj:lightning', 'dress:rain', 'obj:wave'], what: 'a storm'},
  {re: /\b(rain|raining|rained|monsoon|downpour)\b/, any: ['dress:rain'], what: 'rain'},
  {re: /\b(amazon|jungle|rainforest)\b/, any: ['bg:jungle', 'dress:canopy', 'dress:vines', 'dress:ferns'], what: 'jungle'},
  {re: /\b(rivers?|streams?|creek)\b/, any: ['obj:stream', 'bg:sea'], what: 'water / a stream'},
  {re: /\b(ships?|boats?|vessels?|navy|fleet|warships?)\b/, any: ['obj:ship', 'obj:destroyer', 'obj:missileboat', 'obj:lifeboat', 'obj:endurance', 'obj:submarine', 'bg:subinterior'], what: 'a ship'},
  {re: /\b(submarines?|u-boat)\b/, any: ['obj:submarine', 'bg:subinterior', 'bg:underwater'], what: 'a submarine'},
  {re: /\b(snow|snowing|blizzard)\b/, any: ['bg:snow', 'dress:snowfall'], what: 'snow'},
  {re: /\b(ice|icy|floes?|antarctic|antarctica)\b/, any: ['bg:snow', 'obj:ice', 'dress:ice-floes', 'obj:endurance'], what: 'ice'},
  {re: /\b(sea|ocean|waves)\b/, any: ['bg:sea', 'bg:underwater', 'obj:wave', 'dress:waves-fg', 'obj:ship', 'obj:lifeboat', 'obj:destroyer', 'obj:missileboat', 'obj:endurance', 'obj:submarine'], what: 'the sea'},
  {re: /\b(trains?|railway|(train|railway|tube|metro) station)\b|\bstation\b(?! ?\w*whal)/, any: ['obj:train', 'obj:stationsign', 'obj:cabin'], what: 'a train / station'},
  {re: /\b(rockets?)\b/, any: ['obj:rocket'], what: 'a rocket'},
  {re: /\b(missiles?)\b/, any: ['obj:missile', 'obj:missileboat', 'obj:warnscreen', 'obj:rocket'], what: 'a missile'},
  {re: /\b(radio|transmitter|morse)\b/, any: ['obj:radio'], what: 'a radio'},
  {re: /\b(letters?|telegram|newspapers?|headline)\b/, any: ['obj:letter', 'obj:newspaper', 'obj:dustletters', 'obj:proclamation'], what: 'a letter / newspaper'},
  {re: /\b(phone|telephone)\b/, any: ['obj:phone'], what: 'a phone'},
  {re: /\b(gold)\b/, any: ['obj:goldpile', 'obj:coin', 'obj:camel', 'obj:chart'], what: 'gold'},
  {re: /\b(camels?|caravan)\b/, any: ['obj:camel'], what: 'camels'},
  {re: /\b(moon)\b/, any: ['obj:moon', 'bg:lunar', 'bg:space'], what: 'the moon'},
  {re: /\b(dogs?|puppy)\b/, any: ['animal:dog'], what: 'a dog'},
  {re: /\b(pigs?|boar)\b/, any: ['animal:pig'], what: 'a pig'},
  {re: /\b(explosion|explodes?|exploded|blast|bomb|bombs|blew)\b/, any: ['obj:burst', 'obj:mushroom', 'obj:smoke', 'impact', 'whiteout', 'obj:depthcharge', 'obj:howdah'], what: 'an explosion'},
  {re: /\b(fire|fires|burning|burned|burnt|flames|blaze)\b/, any: ['obj:burst', 'obj:smoke', 'obj:oiltanks', 'dress:embers', 'bg:sea:fire', 'obj:flare'], what: 'fire'},
  {re: /\b(sun|sunlight|sunshine)\b/, any: ['obj:sun', 'obj:sunclouds', 'obj:well', 'obj:gnomon', 'bg:sky', 'bg:sunset'], what: 'the sun'},
  {re: /\b(shadows?)\b/, any: ['obj:gnomon', 'obj:diagram', 'obj:well'], what: 'a shadow'},
  {re: /\b(the|a|village|deep) wells?\b/, any: ['obj:well'], what: 'a well'},
  {re: /\b(christmas|carols?)\b/, any: ['obj:xmastree', 'obj:gift'], what: 'Christmas'},
  {re: /\b(trench|trenches)\b/, any: ['obj:trench', 'dress:sandbags', 'dress:barbed'], what: 'trenches'},
  {re: /\b(football|ball)\b/, any: ['obj:football'], what: 'a football'},
  {re: /\b(huts?|cabin|shack)\b/, any: ['obj:cabin'], what: 'a hut'},
  {re: /\b(city|town|village|streets?)\b/, any: ['bg:town', 'bg:paris', 'dress:skyline', 'obj:church'], what: 'a town'},
  {re: /\b(prison|cell|jail|camp)\b/, any: ['bg:cell', 'obj:chains', 'obj:wire', 'dress:barbed'], what: 'a prison / camp'},
  {re: /\b(bunker)\b/, any: ['bg:bunker'], what: 'a bunker'},
  {re: /\b(tunnel|shelter)\b/, any: ['bg:tunnel'], what: 'a tunnel'},
  {re: /\b(mountains?|peaks?|pass|himalaya|himalayas|ridge)\b/, any: ['obj:mountains', 'bg:snow'], what: 'mountains'},
  {re: /\b(desert|sahara|dunes?)\b/, any: ['dress:dunes', 'obj:camel', 'obj:pyramids', 'obj:palm'], what: 'desert'},
  {re: /\b(pyramids?)\b/, any: ['obj:pyramids'], what: 'pyramids'},
  {re: /\b(graves?|grave|buried|funeral|tomb|tombs)\b/, any: ['obj:grave', 'obj:tombs'], what: 'a grave'},
  {re: /\b(satellites?)\b/, any: ['obj:satellite', 'obj:warnscreen'], what: 'a satellite'},
  {re: /\b(radar)\b/, any: ['obj:radar', 'obj:warnscreen'], what: 'radar'},
  {re: /\b(parachutes?)\b/, any: ['obj:parachute', 'obj:capsule'], what: 'a parachute'},
  {re: /\b(torpedo|torpedoes)\b/, any: ['obj:torpedo'], what: 'a torpedo'},
  {re: /\b(map|route|marched|march)\b/, any: ['map'], what: 'a map / route', soft: true},
  {re: /\b(crowds?|thousands|hundreds|everyone|nation|people|soldiers|troops|army|men|crew|villagers)\b/, any: ['crowd', 'chars:2'], what: 'several people', soft: true},
];

const DAYLIGHT = new Set(['sky', 'sunset', 'study', 'office']);
const isNightBg = (bg) => bg.kind === 'night' || bg.kind === 'space' || /night|dark/.test(bg.color ?? '') || (bg.kind === 'sea' && ['night', 'fire'].includes(bg.color));
const isDayBg = (bg) => !isNightBg(bg) && (DAYLIGHT.has(bg.kind) || (['town', 'paris', 'snow', 'sea', 'jungle'].includes(bg.kind) && !bg.color) || /day/.test(bg.color ?? ''));

export function dressingFor(bg) {
  if (bg.dressing === 'none') return [];
  const base = Array.isArray(bg.dressing) ? bg.dressing : DRESSING.defaults[bg.kind] ?? [];
  return [...base, ...(bg.addDressing ?? [])];
}

function sceneTags(scene, cast) {
  const tags = new Set([`bg:${scene.background.kind}`, `bg:${scene.background.kind}:${scene.background.color ?? ''}`]);
  for (const d of dressingFor(scene.background)) tags.add(`dress:${d}`);
  for (const o of scene.objects ?? []) tags.add(`obj:${o.kind}`);
  for (const c of scene.characters ?? []) {
    tags.add(`who:${c.who}`);
    if (cast?.[c.who]?.animal) tags.add(`animal:${cast[c.who].animal}`);
  }
  for (const c of scene.crowds ?? []) {
    tags.add('crowd');
    if (cast?.[c.who]?.animal) tags.add(`animal:${cast[c.who].animal}`);
  }
  if ((scene.characters ?? []).length >= 2) tags.add('chars:2');
  if (scene.map) tags.add('map');
  if (scene.impactOnWord) tags.add('impact');
  if (scene.whiteoutOnWord) tags.add('whiteout');
  return tags;
}

// ---------------------------------------------------------------- main
const STOP = new Set('the a an of and to in on at by for with from his her their its is was are were be no not only this that these those it he she they we you i my our your as into over under after before then than but or so if all one day days year years age km mile miles who what when where why how him them us me just very more most less few many much some any each every own same other another'.split(' '));

export function qaSync(id, {strict = false, asrPath, static: isStatic = false} = {}) {
  const warnings = [];
  const sb = readJson(path.join(reelDir(id), 'storyboard.json'));
  // --static (before the voice exists): fake timing at ~2.3 words/s so presence-per-scene checks still run
  let fake;
  if (isStatic || !fs.existsSync(path.join(reelDir(id), 'words.json'))) {
    isStatic = true;
    fake = sb.scenes.flatMap((s) => tokens(s.narration)).map((text, i) => ({text, start: 0.2 + i * 0.43, end: 0.2 + i * 0.43 + 0.38}));
  }
  const tl = resolve(id, {write: false, warn: (m) => warnings.push(m), ...(fake ? {words: fake} : {})});
  const findings = [];
  const seen = new Set();
  const push = (level, check, scene, msg, el) => {
    if (seen.has(scene + msg)) return;
    seen.add(scene + msg);
    findings.push({level: el?.qa ? 'WAIVED' : strict && level === 'WARN' ? 'FAIL' : level, check, scene, msg, ...(el?.qa ? {waiver: el.qa} : {})});
  };

  // transcript + cues (resolve warnings)
  for (const w of warnings) {
    const m = w.match(/scene (\S+):/);
    if (/expected .* got|narration has/.test(w)) push('FAIL', 'transcript', m?.[1] ?? '-', w.replace('[resolve] ', ''));
    else if (/onWord .* not found/.test(w)) push('FAIL', 'cues', m?.[1] ?? '-', w.replace('[resolve] ', '') + ' (the visual fires at a guessed time)');
    else push('WARN', 'resolve', m?.[1] ?? '-', w.replace('[resolve] ', ''));
  }

  const words = tl.words;
  const allNums = numbersIn(words).map((n) => ({...n, at: words[n.idx].start}));
  const spokenMonths = words.map((w, i) => ({m: MONTH_OF(w.text), at: w.start, i})).filter((x) => x.m);
  const spokenNorm = words.map((w) => ({n: norm(w.text).replace(/'s$/, ''), at: w.start}));
  const fmt = (x) => `${x.toFixed(1)} s`;

  for (const scene of tl.scenes) {
    const sid = scene.id;
    // cut: words must sit inside their scene
    const ws = scene.words ?? [];
    if (!isStatic && ws.length && ws[ws.length - 1].end > scene.end + 0.15) push('FAIL', 'cut', sid, `last word "${ws[ws.length - 1].text}" ends at ${fmt(ws[ws.length - 1].end)}, after the cut at ${fmt(scene.end)}`);

    const sceneNums = allNums.filter((n) => n.at >= scene.start - 0.05 && n.at < scene.end);
    for (const el of screenTexts(scene)) {
      const shown = el.texts.join(' | ');
      // said up to 2 s before it appears, or anywhere earlier in the same scene (end cards: 6 s), and until it leaves
      const lo = Math.min(el.at - (el.what === 'end card' ? 6 : 2.0), scene.start - 0.3);
      const hi = el.until + 0.5;
      // numbers
      const listNumber = el.kicker && el.texts.length === 1 && /^#?\d$/.test(el.texts[0].trim()); // "1", "2", "3" list numbering
      for (const n of numbersIn(el.texts.map((t) => ({text: t})))) {
        if (n.soft || listNumber) continue;
        const hits = allNums.filter((s) => s.vals.some((v) => n.vals.includes(v)));
        const near = hits.filter((s) => s.at >= lo && s.at <= hi);
        const said = sceneNums.length ? sceneNums.map((s) => `"${s.text}"`).join(', ') : 'no number';
        if (el.defaulted && !hits.length) push('FAIL', 'hidden', sid, `${el.what} shows "${n.text}" from a component default the storyboard never set; scene says ${said}`, el);
        else if (!hits.length) {
          const DIST = ['km', 'mile', 'm', 'ft'];
          const year = (v) => v >= 1000 && v <= 2100;
          const clash = sceneNums.find((s) => (n.unit && s.unit && (n.unit === s.unit || (DIST.includes(n.unit) && DIST.includes(s.unit)))) || (n.vals.some(year) && s.vals.some(year)));
          if (clash) push('FAIL', 'number', sid, `CONTRADICTS: ${el.what} shows "${n.text}${n.unit ? ' ' + n.unit : ''}" while the audio says "${clash.text}${clash.unit ? ' ' + clash.unit : ''}"`, el);
          else push('FAIL', 'number', sid, `${el.what} shows "${n.text}" (in "${shown}") but the narration never says it; this scene says ${said}`, el);
        }
        else if (!near.length) push('FAIL', 'number', sid, `${el.what} shows "${n.text}" at ${fmt(el.at)}-${fmt(el.until)} but it is said at ${hits.map((h) => fmt(h.at)).join(', ')}`, el);
        else if (n.unit && near[0].unit && n.unit !== near[0].unit && !(n.unit === 'year' || near[0].unit === 'year'))
          push('FAIL', 'unit', sid, `${el.what} shows "${n.text}" as ${n.unit} but the narration says "${near[0].text} ${near[0].unit}"`, el);
      }
      // months
      for (const p of pieces(el.texts.map((t) => ({text: t})))) {
        const m = MONTH_OF(p.p);
        if (!m || (m === 'may' && p.p !== p.p.toUpperCase())) continue;
        const hits = spokenMonths.filter((s) => s.m === m);
        const near = hits.filter((s) => s.at >= lo && s.at <= hi);
        if (!hits.length) push('FAIL', 'month', sid, `${el.what} shows "${p.p}" but the narration never says ${m}`, el);
        else if (!near.length) push('FAIL', 'month', sid, `${el.what} shows "${p.p}" at ${fmt(el.at)} but ${m} is said at ${hits.map((h) => fmt(h.at)).join(', ')}`, el);
      }
      // names / words (titles only; kickers are context lines)
      if (!el.kicker) {
        const unsaid = [];
        for (const p of pieces(el.texts.map((t) => ({text: t})))) {
          const w = norm(p.p).replace(/'s$/, '').replace(/'/g, '');
          if (w.length < 3 || /\d/.test(w) || STOP.has(w) || wordNum(w) || MONTH_OF(w)) continue;
          const stem = w.slice(0, Math.max(4, Math.min(w.length, 6)));
          const hit = spokenNorm.filter((s) => s.n.replace(/'/g, '').startsWith(stem) || (s.n.length >= 4 && w.startsWith(s.n.replace(/'/g, ''))));
          if (!hit.some((s) => s.at >= lo - 1.5 && s.at <= hi + 1.5)) unsaid.push(p.p + (hit.length ? ` (said at ${fmt(hit[0].at)})` : ''));
        }
        const ctx = el.what.startsWith('object') || el.what === 'map land' || el.what === 'office calendar';
        if (unsaid.length) push(ctx ? 'INFO' : 'WARN', 'name', sid, `${el.what} "${shown}" shows words not said in this moment: ${unsaid.join(', ')}`, el);
      }
    }

    // visual coverage + day/night
    const nar = spoken(sb.scenes.find((s) => s.id === sid)?.narration ?? '').toLowerCase();
    const tags = sceneTags(scene, tl.cast);
    for (const lx of LEX) {
      const m = nar.match(lx.re);
      if (!m) continue;
      if (!lx.any.some((a) => tags.has(a) || [...tags].some((t) => t.startsWith(a + ':')))) push(lx.soft ? 'INFO' : 'WARN', 'visual', sid, `narration says "${m[0]}" but nothing on screen shows ${lx.what} (scene has: ${[...tags].filter((t) => !t.endsWith(':')).join(', ')})`);
    }
    if (/\b(night|midnight|dark|darkness)\b/.test(nar) && isDayBg(scene.background)) push('WARN', 'daynight', sid, `narration says night/dark but the background is ${scene.background.kind}${scene.background.color ? ' ' + scene.background.color : ''} (daylight)`);
    if (/\b(morning|sunrise|noon|daylight|sunny)\b/.test(nar) && isNightBg(scene.background)) push('WARN', 'daynight', sid, `narration says day but the background is night`);

    // density
    const story = (scene.characters ?? []).length + (scene.crowds ?? []).length * 2 + (scene.objects ?? []).length + (scene.map ? 3 : 0);
    const dress = dressingFor(scene.background).length;
    if (story + Math.min(dress, 2) < 3) push('WARN', 'sparse', sid, `only ${story} story element(s) and ${dress} dressing layer(s); add props, a second character or set dressing that fits the line`);
  }

  // asr: numbers the audio actually says vs the script
  if (!isStatic && asrPath && fs.existsSync(asrPath)) {
    const asr = readJson(asrPath);
    const asrNums = numbersIn(asr).map((n) => ({...n, at: asr[n.idx].start}));
    for (const n of allNums) {
      if (n.soft) continue;
      const ok = asrNums.some((a) => Math.abs(a.at - n.at) < 2.0 && a.vals.some((v) => n.vals.includes(v)));
      if (!ok) {
        const heard = asrNums.filter((a) => Math.abs(a.at - n.at) < 2.0).map((a) => `"${a.text}"`);
        const sc = tl.scenes.find((s) => n.at >= s.start && n.at < s.end)?.id ?? '-';
        push('FAIL', 'asr', sc, `script says "${n.text}" at ${fmt(n.at)} but the audio sounds like ${heard.length ? heard.join(', ') : 'no number'}`);
      }
    }
  }

  const count = (l) => findings.filter((f) => f.level === l).length;
  return {id, static: isStatic, duration: tl.duration, scenes: tl.scenes.length, fail: count('FAIL'), warn: count('WARN'), waived: count('WAIVED'), info: count('INFO'), findings};
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = args();
  const ids = a._;
  if (!ids.length) throw new Error('usage: qa_sync.mjs <reelId> [more ids] [--strict] [--asr path] [--json out.json] [--quiet] [--info]');
  const reports = [];
  let failed = false;
  for (const id of ids) {
    const asrPath = a.asr ?? path.join(reelDir(id), 'asr.json');
    const r = qaSync(id, {strict: !!a.strict, asrPath, static: !!a.static});
    reports.push(r);
    failed ||= r.fail > 0;
    console.log(`\n[qa-sync] ${id}: ${r.fail} FAIL, ${r.warn} WARN, ${r.waived} waived  (${r.scenes} scenes, ${r.duration.toFixed(1)} s)${r.static ? '  [static: no voice yet, timing approximate]' : fs.existsSync(asrPath) ? '' : '  [no asr.json: audio numbers not checked; run scripts/asr_check.py]'}`);
    if (!a.quiet)
      for (const f of r.findings) if (f.level !== 'INFO' || a.info) console.log(`  ${f.level.padEnd(6)} ${f.check.padEnd(10)} ${String(f.scene).padEnd(12)} ${f.msg}${f.waiver ? `  [waived: ${f.waiver}]` : ''}`);
  }
  if (a.json) writeJson(a.json, reports);
  process.exit(failed ? 1 : 0);
}
