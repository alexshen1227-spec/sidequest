"use strict";
/* ============================================================
   SideQuest — App Engine
   ============================================================ */

/* ───────────────────────── tiny helpers ───────────────────────── */
const $  = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const dateStr = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const fmtMins = (m) => (m < 60 ? `~${m} min` : `~${(m / 60) % 1 === 0 ? m / 60 : (m / 60).toFixed(1)} hr`);

const fmtClock = (totalSec) => {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}` : `${m}:${String(ss).padStart(2, "0")}`;
};

const fmtDur = (sec) => {
  if (sec < 60) return `${Math.round(sec)}s`;
  if (sec < 3600) return `${Math.round(sec / 60)} min`;
  return `${(sec / 3600).toFixed(1)} hr`;
};

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

function hashStr(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ───────────────────────── constants ───────────────────────── */
const CATS = {
  athletic: { icon: "🏃", label: "Athletic" },
  home:     { icon: "🏠", label: "At Home" },
  social:   { icon: "💬", label: "Social" },
  brain:    { icon: "🧠", label: "Brain" },
  creative: { icon: "🎨", label: "Creative" },
  outdoors: { icon: "🌿", label: "Outdoors" },
  kitchen:  { icon: "🍳", label: "Kitchen" },
  chill:    { icon: "🫧", label: "Chill" },
  wildcard: { icon: "🎲", label: "Wildcard" },
};
const CAT_KEYS = Object.keys(CATS);

const RARITY = [
  { key: "common",    name: "COMMON",    xp: 10  },
  { key: "uncommon",  name: "UNCOMMON",  xp: 20  },
  { key: "rare",      name: "RARE",      xp: 35  },
  { key: "epic",      name: "EPIC",      xp: 60  },
  { key: "legendary", name: "LEGENDARY", xp: 100 },
];
const RARITY_WEIGHTS = [44, 30, 16, 7, 3];
const RARITY_COLORS = ["#9aa4b2", "#34d399", "#60a5fa", "#b07aff", "#fbbf24"];

const LEVEL_TITLES = [
  [1, "Fresh Adventurer"], [2, "Couch Conqueror"], [3, "Curious Wanderer"],
  [5, "Quest Apprentice"], [7, "Dice Whisperer"], [9, "Boredom Hunter"],
  [12, "Side Quest Specialist"], [15, "Seasoned Roller"], [18, "Keeper of Streaks"],
  [22, "Quest Veteran"], [26, "Boredom Slayer"], [30, "Legend in Training"],
  [35, "Mythic Doer"], [40, "Grandmaster of Whim"], [50, "The Unbored"],
];

const TAGLINES = [
  "Boredom doesn't stand a chance.",
  "Fate has opinions about your afternoon.",
  "The dice know what you need.",
  "Adventure is one roll away.",
  "Your couch will understand.",
  "Somewhere, a quest is waiting.",
  "Free time is a resource. Spend it weird.",
  "Today has a secret level.",
];

const COMPLETE_QUIPS = [
  "Quest complete. The guild approves.",
  "Nicely done, adventurer.",
  "A rare feat, executed with style.",
  "EPIC. The bards will sing of this.",
  "LEGENDARY. Reality bends in respect.",
];

const ROLL_QUIPS = [
  "", // common — let the quest speak
  "A solid find.",
  "Ooh — a rare one.",
  "An EPIC quest appears!",
  "✨ LEGENDARY! The stars align! ✨",
];

const APP_VERSION = "1.1.0";
const WHATS_NEW = [
  ["🎁", "90 brand-new quests", "Every category got fresh side quests AND long quests."],
  ["🌀", "Twists", "Spice up an active quest with a random modifier for +25% XP."],
  ["📲", "Install on your phone", "Add to home screen — full-screen app, works offline, auto-updates."],
  ["🛟", "Safer saves", "Automatic backup copy, storage protection, and copy/paste save transfer."],
  ["📣", "Share victories", "Brag button on the completion screen."],
  ["🏅", "4 new achievements", "Including one for surviving a twist."],
  ["✨", "UI glow-up", "Aurora background, shimmering XP bars, rarity accents, hot-streak flame."],
];

const TWISTS = [
  "Do it while humming a theme song you compose on the spot.",
  "Non-dominant hand leads wherever physically possible.",
  "Narrate everything you do in third person.",
  "A dramatic accent must be maintained throughout.",
  "Finish in 75% of the estimated time. The clock is watching.",
  "No talking — communicate only in gestures and meaningful looks.",
  "Your harshest rival is watching. Impress them.",
  "Alternate every two minutes: theatrical slowness, then blinding speed.",
  "Invent a catchphrase and use it at least three times.",
  "You're being filmed for a documentary. Glance at the camera occasionally.",
  "Soundtrack required — play music that completely mismatches the task.",
  "Award yourself style points out loud as you go.",
  "Stay on your toes (literally) whenever you're standing.",
  "Thank every object you use. Sincerely.",
  "Do a victory spin after each sub-step.",
  "You have amnesia about why you started. Rediscover the quest as you go.",
  "An imaginary apprentice shadows you — teach them as you work.",
  "Speak only in questions whenever you speak.",
  "Gravity is 10% stronger today. Move accordingly.",
  "The floor is wired with sound sensors. Move silently or be detected.",
  "Hold a one-sided phone call about the quest while doing it.",
  "Provide your own sound effects, by mouth, for every action.",
  "End with a formal bow to the room, no matter what happened.",
  "Your shadow is your coach. Check in with it for feedback twice.",
];

/* ───────────────────────── quest database ───────────────────────── */
function buildDb(list, prefix, isLong) {
  const seen = new Set();
  return list.map((q, i) => {
    let id = `${prefix}-${slug(q.title)}`;
    if (seen.has(id)) id += `-${i}`;
    seen.add(id);
    return { ...q, id, long: isLong };
  });
}
const DB_SIDE = buildDb(SIDE_QUESTS, "sq", false);
const DB_LONG = buildDb(LONG_QUESTS, "lq", true);

/* ───────────────────────── storage / state ───────────────────────── */
const SAVE_KEY = "sidequest.save.v1";
let memStore = null; // fallback when localStorage unavailable

function defaults() {
  return {
    v: 1,
    lastVersion: null,   // last APP_VERSION seen — drives the "what's new" modal
    settings: { theme: "dark", sound: true, motion: "auto" },
    filters: { cats: [...CAT_KEYS], mode: "side" },
    player: {
      xp: 0,
      completions: [],   // {id,title,cat,rarity,mode,mins,secs,xp,ts,daily,twisted}
      abandoned: 0,
      rerolls: 0,
      totalRolls: 0,
      shares: 0,
      backups: 0,
      lastBackupAt: null,
      lastBackupNag: 0,
      streak: { count: 0, last: null, best: 0 },
      achievements: {},  // id -> ts
      customs: [],       // {id,title,desc,cat,rarity,mins,long}
      customsMade: 0,
      flags: { rolledLegendary: false },
      lastSeen: [],      // recently rolled quest ids
      dailyDone: {},     // 'YYYY-MM-DD' -> true
    },
    active: null, // {qid,title,desc,cat,rarity,mins,mode,xp,isDaily,dailyFor,custom,startedAt,twist}
  };
}

const BAK_KEY = "sidequest.save.v1.bak";
let isFreshInstall = true;
let recoveredFromBackup = false;

// main save first; if it's missing or corrupted, fall back to the rolling backup
function readSaveData() {
  let raw = null;
  try { raw = localStorage.getItem(SAVE_KEY); }
  catch (e) { raw = memStore; }
  if (raw) {
    try {
      const d = JSON.parse(raw);
      if (d && d.v === 1) return d;
    } catch (e) { /* corrupted — try the backup */ }
  }
  try {
    const bak = localStorage.getItem(BAK_KEY);
    if (bak) {
      const d = JSON.parse(bak);
      if (d && d.v === 1) { recoveredFromBackup = true; return d; }
    }
  } catch (e) { /* no luck */ }
  return null;
}

function loadState() {
  const base = defaults();
  const data = readSaveData();
  if (!data) return base;
  isFreshInstall = false;
  try {
    // defensive merge
    const st = base;
    st.lastVersion = typeof data.lastVersion === "string" ? data.lastVersion : null;
    Object.assign(st.settings, data.settings || {});
    if (Array.isArray(data.filters?.cats)) st.filters.cats = data.filters.cats.filter((c) => CAT_KEYS.includes(c));
    if (st.filters.cats.length === 0) st.filters.cats = [...CAT_KEYS];
    if (data.filters?.mode === "long") st.filters.mode = "long";
    const p = data.player || {};
    st.player.xp = Math.max(0, Number(p.xp) || 0);
    st.player.completions = Array.isArray(p.completions) ? p.completions : [];
    st.player.abandoned = Number(p.abandoned) || 0;
    st.player.rerolls = Number(p.rerolls) || 0;
    st.player.totalRolls = Number(p.totalRolls) || 0;
    st.player.shares = Number(p.shares) || 0;
    st.player.backups = Number(p.backups) || 0;
    st.player.lastBackupAt = p.lastBackupAt || null;
    st.player.lastBackupNag = Number(p.lastBackupNag) || 0;
    Object.assign(st.player.streak, p.streak || {});
    st.player.achievements = p.achievements || {};
    st.player.customs = Array.isArray(p.customs) ? p.customs : [];
    st.player.customsMade = Number(p.customsMade) || 0;
    Object.assign(st.player.flags, p.flags || {});
    st.player.lastSeen = Array.isArray(p.lastSeen) ? p.lastSeen : [];
    st.player.dailyDone = p.dailyDone || {};
    st.active = data.active || null;
    return st;
  } catch (e) {
    return base;
  }
}

let storageWarned = false;
function save() {
  const json = JSON.stringify(state);
  try { localStorage.setItem(SAVE_KEY, json); }
  catch (e) {
    memStore = json;
    if (!storageWarned) { storageWarned = true; showToast("⚠️ Couldn't save — progress is temporary in this browser"); }
  }
}

let state = loadState();

/* ───────────────────────── leveling ───────────────────────── */
const needFor = (lvl) => 100 + (lvl - 1) * 60;
function levelInfo(xp) {
  let lvl = 1, rem = xp;
  while (rem >= needFor(lvl)) { rem -= needFor(lvl); lvl++; }
  return { lvl, into: rem, need: needFor(lvl) };
}
function titleFor(lvl) {
  let t = LEVEL_TITLES[0][1];
  for (const [min, title] of LEVEL_TITLES) if (lvl >= min) t = title;
  return t;
}

/* ───────────────────────── quest pool & rolling ───────────────────────── */
function allQuests(mode) {
  const official = mode === "long" ? DB_LONG : DB_SIDE;
  const customs = state.player.customs.filter((c) => !!c.long === (mode === "long"))
    .map((c) => ({ ...c, custom: true }));
  return official.concat(customs);
}

function questPool() {
  const cats = state.filters.cats;
  return allQuests(state.filters.mode).filter((q) => cats.includes(q.cat));
}

function rollablePool() {
  const pool = questPool();
  if (pool.length === 0) return pool;
  const recent = new Set(state.player.lastSeen);
  const cutoff = Date.now() - 5 * 86400000;
  for (const c of state.player.completions) if (c.ts >= cutoff) recent.add(c.id);
  const filtered = pool.filter((q) => !recent.has(q.id));
  return filtered.length >= 3 ? filtered : pool;
}

function pickQuest(pool) {
  const tiers = [];
  for (let r = 0; r < 5; r++) {
    const t = pool.filter((q) => q.rarity === r);
    if (t.length) tiers.push({ r, t, w: RARITY_WEIGHTS[r] });
  }
  if (!tiers.length) return null;
  let total = 0;
  for (const x of tiers) total += x.w;
  let roll = Math.random() * total;
  for (const x of tiers) {
    roll -= x.w;
    if (roll < 0) return x.t[Math.floor(Math.random() * x.t.length)];
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

function questXp(q, mode, isDaily) {
  let xp = RARITY[q.rarity].xp * (mode === "long" ? 3 : 1);
  if (isDaily) xp = Math.round(xp * 1.5);
  return xp;
}

function rememberSeen(id) {
  const ls = state.player.lastSeen;
  const ix = ls.indexOf(id);
  if (ix !== -1) ls.splice(ix, 1);
  ls.push(id);
  while (ls.length > 10) ls.shift();
}

/* ───────────────────────── daily quest ───────────────────────── */
function dailyQuest(date = dateStr()) {
  const pool = [...DB_SIDE].sort((a, b) => (a.id < b.id ? -1 : 1));
  const rng = mulberry32(hashStr("sidequest-daily-" + date));
  return pool[Math.floor(rng() * pool.length)];
}

/* ───────────────────────── streak ───────────────────────── */
function bumpStreak(now = new Date()) {
  const s = state.player.streak;
  const today = dateStr(now);
  if (s.last === today) return;
  const yest = dateStr(new Date(now.getTime() - 86400000));
  s.count = s.last === yest ? s.count + 1 : 1;
  s.last = today;
  s.best = Math.max(s.best, s.count);
}
function displayStreak() {
  const s = state.player.streak;
  if (!s.last) return 0;
  const today = dateStr();
  const yest = dateStr(new Date(Date.now() - 86400000));
  return s.last === today || s.last === yest ? s.count : 0;
}

/* ───────────────────────── achievements ───────────────────────── */
const ACHIEVEMENTS = [
  { id: "first-quest",    icon: "🎯", name: "First Steps",        desc: "Complete your first quest",                 test: (c) => c.total >= 1 },
  { id: "ten-quests",     icon: "⚔️", name: "Getting Hooked",     desc: "Complete 10 quests",                        test: (c) => c.total >= 10 },
  { id: "fifty-quests",   icon: "🛡️", name: "Quest Machine",      desc: "Complete 50 quests",                        test: (c) => c.total >= 50 },
  { id: "hundred-quests", icon: "👑", name: "Centurion",          desc: "Complete 100 quests",                       test: (c) => c.total >= 100 },
  { id: "first-legend",   icon: "🌟", name: "Jackpot",            desc: "Roll a legendary quest",                    test: (c) => c.rolledLegendary },
  { id: "legend-slayer",  icon: "🏆", name: "Legend Slayer",      desc: "Complete a legendary quest",                test: (c) => c.legendaryDone },
  { id: "daily-first",    icon: "📅", name: "Daily Devotee",      desc: "Complete a daily quest",                    test: (c) => c.dailyDone },
  { id: "streak-3",       icon: "🔥", name: "Kindling",           desc: "Reach a 3-day streak",                      test: (c) => c.bestStreak >= 3 },
  { id: "streak-7",       icon: "⚡", name: "On Fire",            desc: "Reach a 7-day streak",                      test: (c) => c.bestStreak >= 7 },
  { id: "streak-30",      icon: "☄️", name: "Unstoppable",        desc: "Reach a 30-day streak",                     test: (c) => c.bestStreak >= 30 },
  { id: "long-hauler",    icon: "🗻", name: "Long Hauler",        desc: "Complete a long quest",                     test: (c) => c.longDone },
  { id: "well-rounded",   icon: "🧭", name: "Well-Rounded",       desc: "Complete a quest in every category",        test: (c) => c.allCats },
  { id: "specialist",     icon: "🎓", name: "The Specialist",     desc: "Complete 15 quests in one category",        test: (c) => c.maxCat >= 15 },
  { id: "night-owl",      icon: "🦉", name: "Night Owl",          desc: "Complete a quest between 10pm and 4am",     test: (c) => c.nightOwl },
  { id: "early-bird",     icon: "🐦", name: "Early Bird",         desc: "Complete a quest between 5am and 8am",      test: (c) => c.earlyBird },
  { id: "indecisive",     icon: "🎲", name: "Indecisive",         desc: "Reroll 25 times (lifetime)",                test: (c) => c.rerolls >= 25 },
  { id: "architect",      icon: "🏗️", name: "Quest Architect",    desc: "Create a custom quest",                     test: (c) => c.customsMade >= 1 },
  { id: "retreat",        icon: "🏳️", name: "Tactical Retreat",   desc: "Abandon a quest (it happens)",              test: (c) => c.abandoned >= 1 },
  { id: "level-5",        icon: "⭐", name: "Rising Star",        desc: "Reach level 5",                             test: (c) => c.level >= 5 },
  { id: "level-10",       icon: "💫", name: "Double Digits",      desc: "Reach level 10",                            test: (c) => c.level >= 10 },
  { id: "marathon-day",   icon: "🌞", name: "Marathon Day",       desc: "Complete 5 quests in a single day",         test: (c) => c.maxDay >= 5 },
  { id: "comeback",       icon: "🌱", name: "The Comeback",       desc: "Return to questing after 7+ days away",     test: (c) => c.comeback },
  { id: "plot-twist",     icon: "🌀", name: "Plot Twist",         desc: "Complete a twisted quest",                  test: (c) => c.twisted >= 1 },
  { id: "twist-5",        icon: "🌪️", name: "Chaos Theory",       desc: "Complete 5 twisted quests",                 test: (c) => c.twisted >= 5 },
  { id: "backup-1",       icon: "🛟", name: "Save Scummer",       desc: "Back up your save (Settings → Export)",     test: (c) => c.backups >= 1 },
  { id: "share-1",        icon: "📣", name: "Town Crier",         desc: "Share a quest victory",                     test: (c) => c.shares >= 1 },
];

function achievementCtx() {
  const p = state.player;
  const comps = p.completions;
  const byCat = {}, byDay = {};
  let nightOwl = false, earlyBird = false, legendaryDone = false, longDone = false, dailyDoneAny = false, comeback = false;
  let prevTs = null;
  for (const c of comps) {
    byCat[c.cat] = (byCat[c.cat] || 0) + 1;
    const day = dateStr(new Date(c.ts));
    byDay[day] = (byDay[day] || 0) + 1;
    const h = new Date(c.ts).getHours();
    if (h >= 22 || h < 4) nightOwl = true;
    if (h >= 5 && h < 8) earlyBird = true;
    if (c.rarity === 4) legendaryDone = true;
    if (c.mode === "long") longDone = true;
    if (c.daily) dailyDoneAny = true;
    if (prevTs !== null && c.ts - prevTs >= 7 * 86400000) comeback = true;
    prevTs = c.ts;
  }
  return {
    total: comps.length,
    byCat,
    maxCat: Math.max(0, ...Object.values(byCat)),
    maxDay: Math.max(0, ...Object.values(byDay)),
    allCats: CAT_KEYS.every((k) => byCat[k] > 0),
    nightOwl, earlyBird, legendaryDone, longDone, comeback,
    dailyDone: dailyDoneAny,
    bestStreak: p.streak.best,
    rolledLegendary: p.flags.rolledLegendary,
    rerolls: p.rerolls,
    abandoned: p.abandoned,
    customsMade: p.customsMade,
    level: levelInfo(p.xp).lvl,
    twisted: comps.filter((c) => c.twisted).length,
    shares: p.shares || 0,
    backups: p.backups || 0,
  };
}

function checkAchievements({ silent = false } = {}) {
  const ctx = achievementCtx();
  const fresh = [];
  for (const a of ACHIEVEMENTS) {
    if (!state.player.achievements[a.id] && a.test(ctx)) {
      state.player.achievements[a.id] = Date.now();
      fresh.push(a);
    }
  }
  if (fresh.length) {
    save();
    if (!silent) {
      for (const a of fresh) showToast(`${a.icon} Achievement unlocked — ${a.name}!`, "gold");
      sAchieve();
    }
  }
  return fresh;
}

/* ───────────────────────── audio ───────────────────────── */
let actx = null;
function ac() {
  if (!state.settings.sound) return null;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    return actx;
  } catch (e) { return null; }
}
function tone(freq, dur = 0.08, type = "triangle", vol = 0.1, delay = 0) {
  const c = ac();
  if (!c) return;
  try {
    const t0 = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  } catch (e) { /* audio is a luxury, not a right */ }
}
const sClick = () => tone(520, 0.05, "sine", 0.05);
const sTick = () => tone(680 + Math.random() * 160, 0.03, "square", 0.025);
function sReveal(r) {
  const seqs = [
    [392, 494],
    [392, 494, 587],
    [440, 554, 659],
    [466, 587, 698, 932],
    [523, 659, 784, 1047, 1319],
  ];
  seqs[r].forEach((f, i) => tone(f, 0.14, "triangle", 0.09, i * 0.08));
}
const sComplete = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, "triangle", 0.1, i * 0.07));
const sAchieve = () => [880, 1175].forEach((f, i) => tone(f, 0.18, "sine", 0.08, i * 0.1));
const sLevelUp = () => [523, 659, 784, 988, 1319].forEach((f, i) => tone(f, 0.2, "triangle", 0.1, i * 0.09));
const sTwist = () => [440, 587, 740, 587].forEach((f, i) => tone(f, 0.1, "sine", 0.07, i * 0.055));

/* haptics — a tiny rumble on phones, skipped under reduced motion */
function buzz(pattern) {
  try { if (navigator.vibrate && !reducedMotion()) navigator.vibrate(pattern); } catch (e) { /* shrug */ }
}

/* ───────────────────────── motion / theme ───────────────────────── */
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const prefersLight = window.matchMedia("(prefers-color-scheme: light)");
function reducedMotion() {
  return state.settings.motion === "reduced" || (state.settings.motion === "auto" && prefersReduced.matches);
}
function applyTheme() {
  const t = state.settings.theme === "system" ? (prefersLight.matches ? "light" : "dark") : state.settings.theme;
  document.documentElement.setAttribute("data-theme", t);
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = t === "light" ? "#eef1f8" : "#07090e";
}
function applyMotion() {
  document.documentElement.setAttribute("data-motion", reducedMotion() ? "reduced" : "full");
}
prefersLight.addEventListener?.("change", () => { if (state.settings.theme === "system") applyTheme(); });
prefersReduced.addEventListener?.("change", applyMotion);

/* ───────────────────────── confetti ───────────────────────── */
const confetti = (() => {
  const canvas = $("#confetti");
  const ctx = canvas.getContext("2d");
  let parts = [], raf = null, W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.width = Math.floor(innerWidth * dpr);
    H = canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
  }
  resize();
  window.addEventListener("resize", resize);
  function loop() {
    ctx.clearRect(0, 0, W, H);
    parts = parts.filter((p) => p.life > 0 && p.y < H + 40);
    if (!parts.length) { raf = null; return; }
    for (const p of parts) {
      p.vy += 0.12 * dpr;
      p.x += p.vx; p.y += p.vy;
      p.rot += p.vr; p.life -= 1;
      const alpha = Math.min(1, p.life / 30);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.shape === 0) ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      else { ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    raf = requestAnimationFrame(loop);
  }
  function burst(n = 80, colors = ["#7c5cff", "#21c2ff", "#34d399", "#fbbf24", "#fb7185"], yFrac = 0.38) {
    if (reducedMotion()) return;
    const cx = W / 2, cy = H * yFrac;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = (2 + Math.random() * 7) * dpr;
      parts.push({
        x: cx, y: cy,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3 * dpr,
        size: (4 + Math.random() * 6) * dpr,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
        life: 70 + Math.random() * 50,
        shape: Math.random() < 0.7 ? 0 : 1,
      });
    }
    if (!raf) raf = requestAnimationFrame(loop);
  }
  return { burst };
})();

/* ───────────────────────── toasts ───────────────────────── */
function showToast(msg, kind = "") {
  const box = $("#toasts");
  const el = document.createElement("div");
  el.className = `toast ${kind}`;
  el.innerHTML = esc(msg);
  box.appendChild(el);
  while (box.children.length > 3) box.firstElementChild.remove();
  setTimeout(() => {
    el.classList.add("out");
    setTimeout(() => el.remove(), 350);
  }, 3400);
}

/* ───────────────────────── modals ───────────────────────── */
function openModal(html, { dismissable = true } = {}) {
  const root = $("#modal-root");
  root.innerHTML = `<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  const bd = root.firstElementChild;
  if (dismissable) bd.addEventListener("mousedown", (e) => { if (e.target === bd) closeModal(); });
  const focusable = bd.querySelector("button, input, select, textarea");
  if (focusable) setTimeout(() => focusable.focus(), 60);
  return bd.querySelector(".modal");
}
function closeModal() { $("#modal-root").innerHTML = ""; }
const modalOpen = () => !!$("#modal-root").firstElementChild;

/* ───────────────────────── header ───────────────────────── */
function renderHeader() {
  const li = levelInfo(state.player.xp);
  $("#hdr-level").innerHTML = `LV <span>${li.lvl}</span>`;
  $("#hdr-level").title = `${titleFor(li.lvl)} — ${li.into.toLocaleString()} / ${li.need.toLocaleString()} XP to next level`;
  const streak = displayStreak();
  const el = $("#hdr-streak");
  el.textContent = `🔥 ${streak}`;
  el.classList.toggle("cold", streak === 0);
  el.classList.toggle("hot", streak > 0 && state.player.streak.last === dateStr());
  el.title = streak ? `${streak}-day streak — complete a quest daily to keep it alive` : "Complete a quest today to start a streak";
  $("#hdr-xpline").style.transform = `scaleX(${Math.min(1, li.into / li.need)})`;
}

/* ───────────────────────── home view ───────────────────────── */
const uiHome = { phase: "idle", rolled: null, rolling: false };

function questMetaHTML(q, xp) {
  return `<div class="qc-meta">
    <span>⏱ ${fmtMins(q.mins)}</span>
    <span class="xp">✦ ${xp.toLocaleString()} XP</span>
  </div>`;
}
function questTagsHTML(q, { daily = false } = {}) {
  const c = CATS[q.cat] || { icon: "❔", label: q.cat };
  let tags = `<span class="cat-tag">${c.icon} ${c.label}</span>`;
  if (q.long) tags += `<span class="mini-tag long">⏳ LONG</span>`;
  if (daily) tags += `<span class="mini-tag daily">☀️ DAILY</span>`;
  if (q.custom) tags += `<span class="mini-tag custom">✦ CUSTOM</span>`;
  return `<div class="tag-row">${tags}</div>`;
}

function renderHome() {
  const v = $("#view-home");
  const mode = state.filters.mode;
  const pool = questPool();

  // active quest takes over the whole home view
  if (state.active) {
    const a = state.active;
    const worth = Math.round(a.xp * (a.twist ? 1.25 : 1));
    const twistHtml = a.twist
      ? `<div class="twist-box"><span class="tw-ico">🌀</span><div><b>TWISTED · +25% XP</b><span>${esc(a.twist)}</span></div></div>`
      : `<button class="btn-twist" id="btn-twist" title="A random twist gets added to this quest — no take-backs">🌀 Add a Twist <span>+25% XP</span></button>`;
    v.innerHTML = `
      <div class="roll-stage">
        <div class="quest-card r${a.rarity}">
          <div class="active-eyebrow"><span class="dot"></span> QUEST IN PROGRESS</div>
          <div class="qc-top">
            <span class="rarity-tag">${RARITY[a.rarity].name}</span>
            ${questTagsHTML(a, { daily: a.isDaily })}
          </div>
          <h2 class="qc-title">${esc(a.title)}</h2>
          <p class="qc-desc">${esc(a.desc)}</p>
          <div class="timer" id="timer">0:00</div>
          <div class="timer-sub">estimate ${fmtMins(a.mins)} · worth <b>${worth.toLocaleString()} XP</b>${a.twist ? ` <span class="tw-mult">🌀 ×1.25</span>` : ""}</div>
          ${twistHtml}
          <div class="qc-actions">
            <button class="btn good grow" id="btn-complete">✓ Complete Quest</button>
            <button class="btn danger-ghost" id="btn-abandon">Abandon</button>
          </div>
        </div>
      </div>`;
    $("#btn-complete").addEventListener("click", completeActive);
    $("#btn-abandon").addEventListener("click", confirmAbandon);
    $("#btn-twist")?.addEventListener("click", addTwist);
    tickTimer();
    return;
  }

  // top controls
  const today = dateStr();
  const daily = dailyQuest(today);
  const dailyDone = !!state.player.dailyDone[today];
  const dailyXp = questXp(daily, "side", true);

  let dailyHtml;
  if (dailyDone) {
    dailyHtml = `<div class="daily-done">☀️ <span>Daily quest complete — <b>+50% XP claimed</b>. A new one arrives tomorrow.</span></div>`;
  } else {
    dailyHtml = `
      <div class="daily-card">
        <div class="daily-eyebrow"><span>☀️ DAILY QUEST</span><span class="bonus">+50% XP</span></div>
        <div class="daily-title">${esc(daily.title)}</div>
        <div class="daily-desc">${esc(daily.desc)}</div>
        <div class="daily-row">
          <div class="daily-meta"><span>⏱ ${fmtMins(daily.mins)}</span><span style="color:var(--gold)">✦ ${dailyXp} XP</span></div>
          <button class="btn primary small" id="btn-daily">Accept</button>
        </div>
      </div>`;
  }

  const chipsHtml = `
    <div class="chips" id="cat-chips">
      <button class="chip ${state.filters.cats.length === CAT_KEYS.length ? "on" : ""}" data-cat="__all">✨ All</button>
      ${CAT_KEYS.map((k) => `<button class="chip ${state.filters.cats.includes(k) ? "on" : ""}" data-cat="${k}">${CATS[k].icon} ${CATS[k].label}</button>`).join("")}
    </div>
    <div class="pool-note">${pool.length.toLocaleString()} quest${pool.length === 1 ? "" : "s"} in your pool</div>`;

  const segHtml = `
    <div class="seg" role="tablist">
      <button class="seg-btn ${mode === "side" ? "active" : ""}" data-mode="side">⚡ Side Quest</button>
      <button class="seg-btn ${mode === "long" ? "active" : ""}" data-mode="long">🗻 Long Quest</button>
    </div>
    <div class="seg-caption">${mode === "side" ? "Quick hits — most take under an hour" : "Epics — settle in, these take a few hours (3× XP)"}</div>`;

  // stage content by phase
  let stageHtml;
  if (pool.length === 0) {
    stageHtml = `
      <div class="empty">
        <div class="glyph">🕸️</div>
        <h3>No quests match your filters</h3>
        <p>Loosen the filters, adventurer. The quests are out there.</p>
        <button class="btn primary" id="btn-select-all">Select all categories</button>
      </div>`;
  } else if (uiHome.phase === "rolled" && uiHome.rolled) {
    const q = uiHome.rolled;
    const xp = questXp(q, mode, false);
    const quip = ROLL_QUIPS[q.rarity];
    stageHtml = `
      ${quip ? `<div class="pool-note" style="font-size:13px;color:${RARITY_COLORS[q.rarity]};font-weight:600;margin-bottom:10px">${quip}</div>` : ""}
      <div class="quest-card r${q.rarity}" id="rolled-card">
        <div class="qc-top">
          <span class="rarity-tag">${RARITY[q.rarity].name}</span>
          ${questTagsHTML(q)}
        </div>
        <h2 class="qc-title">${esc(q.title)}</h2>
        <p class="qc-desc">${esc(q.desc)}</p>
        ${questMetaHTML(q, xp)}
        <div class="qc-actions">
          <button class="btn primary grow" id="btn-accept">Accept Quest</button>
          <button class="btn" id="btn-reroll">⟳ Reroll</button>
        </div>
      </div>`;
  } else {
    stageHtml = `
      <div class="roll-hero">
        <svg class="big-d20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 2l8.5 5v10L12 22l-8.5-5V7L12 2z"/><path d="M12 2l5 12H7l5-12z"/><path d="M3.5 7L7 14m13.5-7L17 14M12 22l-5-8m5 8l5-8"/>
        </svg>
        <h2>What will fate assign?</h2>
        <p>${TAGLINES[Math.floor(Math.random() * TAGLINES.length)]}</p>
        <button class="roll-btn" id="btn-roll">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 2l8.5 5v10L12 22l-8.5-5V7L12 2z"/><path d="M12 2l5 12H7l5-12z"/>
          </svg>
          ROLL
        </button>
        <div class="roll-hint">or press <kbd>Space</kbd></div>
      </div>`;
  }

  v.innerHTML = `${dailyHtml}${segHtml}${chipsHtml}<div class="roll-stage" id="roll-stage">${stageHtml}</div>`;

  // bind
  $("#btn-daily")?.addEventListener("click", () => acceptQuest(daily, { isDaily: true }));
  $("#btn-roll")?.addEventListener("click", doRoll);
  $("#btn-select-all")?.addEventListener("click", () => { state.filters.cats = [...CAT_KEYS]; save(); renderHome(); sClick(); });
  $("#btn-accept")?.addEventListener("click", () => acceptQuest(uiHome.rolled));
  $("#btn-reroll")?.addEventListener("click", () => { state.player.rerolls++; save(); checkAchievements(); doRoll(); });
  $$("#cat-chips .chip").forEach((chip) =>
    chip.addEventListener("click", () => toggleCat(chip.dataset.cat, chip))
  );
  $$(".seg-btn", v).forEach((b) =>
    b.addEventListener("click", () => {
      if (state.filters.mode !== b.dataset.mode) {
        state.filters.mode = b.dataset.mode;
        uiHome.phase = "idle"; uiHome.rolled = null;
        save(); sClick(); renderHome();
      }
    })
  );
}

function toggleCat(cat, chipEl) {
  const f = state.filters;
  if (cat === "__all") {
    f.cats = [...CAT_KEYS];
  } else if (f.cats.includes(cat)) {
    if (f.cats.length === 1) {
      chipEl.classList.add("wiggle");
      setTimeout(() => chipEl.classList.remove("wiggle"), 450);
      showToast("Keep at least one category — the dice need something to work with");
      return;
    }
    f.cats = f.cats.filter((c) => c !== cat);
  } else {
    f.cats.push(cat);
  }
  uiHome.phase = "idle"; uiHome.rolled = null;
  save(); sClick(); renderHome();
}

/* ── rolling ── */
function doRoll() {
  if (uiHome.rolling || state.active) return;
  const pool = rollablePool();
  if (!pool.length) { renderHome(); return; }
  const q = pickQuest(pool);
  if (!q) return;
  uiHome.rolling = true;
  state.player.totalRolls++;
  rememberSeen(q.id);
  save();

  const stage = $("#roll-stage");
  const reveal = () => {
    uiHome.rolling = false;
    uiHome.phase = "rolled";
    uiHome.rolled = q;
    if (q.rarity === 4 && !state.player.flags.rolledLegendary) {
      state.player.flags.rolledLegendary = true;
      save();
    }
    renderHome();
    checkAchievements();
    sReveal(q.rarity);
    buzz(q.rarity >= 3 ? [14, 70, 24] : 10);
    if (q.rarity === 4) confetti.burst(120, ["#fbbf24", "#fde68a", "#f59e0b", "#fff7ed"]);
    else if (q.rarity === 3) confetti.burst(50, ["#b07aff", "#7c5cff", "#e9d5ff"]);
  };

  if (reducedMotion() || !stage) { reveal(); return; }

  // shuffle animation
  const names = questPool().map((x) => x.title);
  stage.innerHTML = `
    <div class="quest-card shuffling">
      <div class="qc-top"><span class="rarity-tag" style="opacity:.45">ROLLING…</span></div>
      <h2 class="qc-title" id="shuffle-title">${esc(names[0] || "…")}</h2>
      <div class="shuffle-lines"><i></i><i></i></div>
    </div>`;
  const titleEl = $("#shuffle-title");
  let n = 0;
  const iv = setInterval(() => {
    n++;
    if (titleEl) titleEl.textContent = names[Math.floor(Math.random() * names.length)] || "…";
    if (n % 2 === 0) sTick();
    if (n >= 14) { clearInterval(iv); reveal(); }
  }, 75);
}

/* ── accept / complete / abandon ── */
function acceptQuest(q, { isDaily = false } = {}) {
  if (!q || state.active) return;
  const mode = q.long ? "long" : "side";
  state.active = {
    qid: q.id,
    title: q.title,
    desc: q.desc,
    cat: q.cat,
    rarity: q.rarity,
    mins: q.mins,
    long: !!q.long,
    custom: !!q.custom,
    mode,
    isDaily,
    dailyFor: isDaily ? dateStr() : null,
    xp: questXp(q, mode, isDaily),
    startedAt: Date.now(),
  };
  uiHome.phase = "idle"; uiHome.rolled = null;
  save(); sClick(); renderHome();
}

function completeActive() {
  const a = state.active;
  if (!a) return;
  const now = new Date();
  const prevLevel = levelInfo(state.player.xp).lvl;
  const gained = Math.round(a.xp * (a.twist ? 1.25 : 1));

  state.player.completions.push({
    id: a.qid, title: a.title, cat: a.cat, rarity: a.rarity,
    mode: a.mode, mins: a.mins,
    secs: Math.round((Date.now() - a.startedAt) / 1000),
    xp: gained, ts: Date.now(), daily: !!a.isDaily, twisted: !!a.twist,
  });
  bumpStreak(now);
  state.player.xp += gained;
  if (a.isDaily && a.dailyFor) state.player.dailyDone[a.dailyFor] = true;
  const shareInfo = { title: a.title, rarity: a.rarity, gained, twisted: !!a.twist };
  state.active = null;
  save();

  const li = levelInfo(state.player.xp);
  const leveledUp = li.lvl > prevLevel;
  const fresh = checkAchievements({ silent: true });

  renderHeader();
  renderHome();
  sComplete();
  buzz([12, 50, 12]);
  if (leveledUp) { sLevelUp(); confetti.burst(140); }
  else confetti.burst(70, [RARITY_COLORS[a.rarity], "#7c5cff", "#21c2ff"]);

  const quip = COMPLETE_QUIPS[a.rarity];
  const glyphs = ["✅", "🎉", "💎", "🟣", "🌟"];
  const levelBlock = leveledUp
    ? `<div class="cm-level-block up">
         <div class="cm-lv-label up">LEVEL UP!</div>
         <div class="cm-lv-title">Level ${li.lvl} — ${titleFor(li.lvl)}</div>
         <div class="xpbar"><div style="width:${Math.round((li.into / li.need) * 100)}%"></div></div>
       </div>`
    : `<div class="cm-level-block">
         <div class="cm-lv-label">LEVEL ${li.lvl} · ${esc(titleFor(li.lvl))}</div>
         <div class="xpbar"><div style="width:${Math.round((li.into / li.need) * 100)}%"></div></div>
         <div style="font-size:11.5px;color:var(--text-faint);margin-top:6px">${li.into.toLocaleString()} / ${li.need.toLocaleString()} XP</div>
       </div>`;
  const achBlocks = fresh.map((f) =>
    `<div class="cm-ach"><span class="ico">${f.icon}</span><div><b>${esc(f.name)}</b><span>${esc(f.desc)}</span></div></div>`
  ).join("");

  openModal(`
    <div class="cm-center">
      <div class="cm-glyph">${glyphs[a.rarity]}</div>
      <div class="cm-xp">+${gained.toLocaleString()} XP</div>
      ${a.twist ? `<div class="cm-twist">🌀 Twist honored — includes +${(gained - a.xp).toLocaleString()} bonus XP</div>` : ""}
      <div class="cm-quip">${quip}</div>
    </div>
    ${levelBlock}
    ${achBlocks}
    <div class="m-actions">
      <button class="btn" id="cm-share">📣 Share</button>
      <button class="btn primary grow" id="cm-ok">Onward</button>
    </div>`);
  $("#cm-ok").addEventListener("click", closeModal);
  $("#cm-share").addEventListener("click", () => shareVictory(shareInfo));
}

/* ── twists ── */
function addTwist() {
  const a = state.active;
  if (!a || a.twist) return;
  a.twist = TWISTS[Math.floor(Math.random() * TWISTS.length)];
  save();
  sTwist();
  buzz(14);
  renderHome();
  showToast("🌀 The twist is binding. +25% XP on completion.");
}

/* ── sharing ── */
async function shareVictory(d) {
  const li = levelInfo(state.player.xp);
  const text = `🎲 SideQuest complete: "${d.title}" (${RARITY[d.rarity].name}${d.twisted ? " + twist 🌀" : ""}) +${d.gained.toLocaleString()} XP — Level ${li.lvl} ${titleFor(li.lvl)}, ${state.player.completions.length} quests down.`;
  let shared = false;
  if (navigator.share) {
    try { await navigator.share({ text }); shared = true; }
    catch (e) { if (e && e.name === "AbortError") return; }
  }
  if (!shared) {
    if (await copyTextToClipboard(text)) {
      showToast("📋 Copied — paste your glory anywhere");
      shared = true;
    } else {
      showToast("Sharing isn't available in this browser");
    }
  }
  if (shared) {
    state.player.shares++;
    save();
    checkAchievements();
  }
}

function confirmAbandon() {
  openModal(`
    <h3>Abandon quest?</h3>
    <p class="m-desc">No XP, no judgment. The quest returns to the wild, ready to be rolled another day.</p>
    <div class="m-actions">
      <button class="btn grow" id="ab-no">Keep questing</button>
      <button class="btn danger-ghost" id="ab-yes">Abandon</button>
    </div>`);
  $("#ab-no").addEventListener("click", closeModal);
  $("#ab-yes").addEventListener("click", () => {
    state.player.abandoned++;
    state.active = null;
    save();
    closeModal();
    renderHome();
    checkAchievements();
    showToast("🏳️ Quest abandoned. The villagers will cope.");
  });
}

/* ── timer ── */
function tickTimer() {
  const a = state.active;
  if (!a) return;
  const el = $("#timer");
  if (el) el.textContent = fmtClock((Date.now() - a.startedAt) / 1000);
}
setInterval(tickTimer, 1000);

/* ───────────────────────── log view ───────────────────────── */
function renderLog() {
  const v = $("#view-log");
  const p = state.player;
  const comps = [...p.completions].sort((a, b) => b.ts - a.ts);
  const totalSecs = p.completions.reduce((s, c) => s + (c.secs || 0), 0);
  const legends = p.completions.filter((c) => c.rarity === 4).length;

  const stats = `
    <div class="stat-grid">
      <div class="stat-card"><div class="num grad">${p.completions.length.toLocaleString()}</div><div class="lbl">QUESTS DONE</div></div>
      <div class="stat-card"><div class="num grad">${p.xp.toLocaleString()}</div><div class="lbl">TOTAL XP</div></div>
      <div class="stat-card"><div class="num">🔥 ${displayStreak()}</div><div class="lbl">STREAK</div></div>
      <div class="stat-card"><div class="num">${p.streak.best}</div><div class="lbl">BEST STREAK</div></div>
      <div class="stat-card"><div class="num">${totalSecs ? fmtDur(totalSecs) : "0 min"}</div><div class="lbl">TIME QUESTING</div></div>
      <div class="stat-card"><div class="num" style="color:var(--gold)">${legends}</div><div class="lbl">LEGENDARIES</div></div>
    </div>`;

  // category bars
  const byCat = {};
  for (const c of p.completions) byCat[c.cat] = (byCat[c.cat] || 0) + 1;
  const maxCat = Math.max(1, ...Object.values(byCat));
  const bars = CAT_KEYS.filter((k) => byCat[k]).sort((a, b) => byCat[b] - byCat[a])
    .map((k) => `
      <div class="bar-row">
        <span class="bl">${CATS[k].icon} ${CATS[k].label}</span>
        <span class="bt"><span class="bf" style="width:${Math.round((byCat[k] / maxCat) * 100)}%;display:block"></span></span>
        <span class="bn">${byCat[k]}</span>
      </div>`).join("");

  // history grouped by day
  let history = "";
  if (comps.length) {
    const today = dateStr(), yest = dateStr(new Date(Date.now() - 86400000));
    let lastDay = null;
    for (const c of comps.slice(0, 200)) {
      const d = new Date(c.ts);
      const day = dateStr(d);
      if (day !== lastDay) {
        lastDay = day;
        const label = day === today ? "TODAY" : day === yest ? "YESTERDAY"
          : d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }).toUpperCase();
        history += `<div class="h-day">${label}</div>`;
      }
      const cat = CATS[c.cat] || { icon: "❔" };
      const time = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
      history += `
        <div class="h-item">
          <span class="ico">${cat.icon}</span>
          <div class="mid">
            <div class="t">${esc(c.title)}</div>
            <div class="s"><span class="rar-dot" style="background:${RARITY_COLORS[c.rarity]}"></span>${RARITY[c.rarity].name.toLowerCase()}${c.daily ? " · ☀️ daily" : ""}${c.mode === "long" ? " · long quest" : ""} · ${time}</div>
          </div>
          <span class="xp" style="color:${RARITY_COLORS[c.rarity]}">+${c.xp}</span>
        </div>`;
    }
    if (comps.length > 200) history += `<div class="pool-note">…and ${comps.length - 200} more</div>`;
  } else {
    history = `
      <div class="empty">
        <div class="glyph">📜</div>
        <h3>Your quest log is empty</h3>
        <p>Every legend starts with a single roll. Go get your first quest.</p>
      </div>`;
  }

  v.innerHTML = `
    <div class="view-title">Quest Log</div>
    <div class="view-sub">Your deeds, recorded for posterity${p.abandoned ? ` · abandoned: ${p.abandoned} (no judgment)` : ""}</div>
    ${stats}
    ${bars ? `<div class="section-label">BY CATEGORY</div><div class="bars">${bars}</div>` : ""}
    <div class="section-label">HISTORY</div>
    ${history}`;
}

/* ───────────────────────── trophies view ───────────────────────── */
function renderTrophies() {
  const v = $("#view-trophies");
  const p = state.player;
  const li = levelInfo(p.xp);
  const unlockedCount = Object.keys(p.achievements).length;

  const tiles = ACHIEVEMENTS.map((a) => {
    const ts = p.achievements[a.id];
    const when = ts ? new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : null;
    return `
      <div class="ach-tile ${ts ? "unlocked" : "locked"}">
        <span class="ico">${a.icon}</span>
        <div>
          <div class="t">${a.name}</div>
          <div class="d">${a.desc}</div>
          ${when ? `<div class="when">Unlocked ${when}</div>` : ""}
        </div>
      </div>`;
  }).join("");

  v.innerHTML = `
    <div class="view-title">Trophies</div>
    <div class="view-sub">${unlockedCount} of ${ACHIEVEMENTS.length} unlocked</div>
    <div class="player-card">
      <div class="avatar">${li.lvl}</div>
      <div class="player-info">
        <div class="player-title">${titleFor(li.lvl)}</div>
        <div class="player-sub">Level ${li.lvl} · ${li.into.toLocaleString()} / ${li.need.toLocaleString()} XP · ${p.completions.length} quest${p.completions.length === 1 ? "" : "s"}</div>
        <div class="xpbar"><div style="width:${Math.round((li.into / li.need) * 100)}%"></div></div>
      </div>
    </div>
    <div class="ach-grid">${tiles}</div>`;
}

/* ───────────────────────── settings view ───────────────────────── */
function renderSettings() {
  const v = $("#view-settings");
  const s = state.settings;
  const customs = state.player.customs;

  const customItems = customs.length
    ? customs.map((c) => `
        <div class="custom-item">
          <span>${CATS[c.cat]?.icon || "❔"}</span>
          <div class="mid">
            <div class="t">${esc(c.title)}</div>
            <div class="s">${RARITY[c.rarity].name.toLowerCase()} · ${c.long ? "long quest" : "side quest"} · ${fmtMins(c.mins)}</div>
          </div>
          <button class="del" data-del="${esc(c.id)}">Delete</button>
        </div>`).join("")
    : `<div style="font-size:12.5px;color:var(--text-faint)">No custom quests yet. Forge your own — they join the roll pool instantly.</div>`;

  v.innerHTML = `
    <div class="view-title">Settings</div>
    <div class="view-sub">Tune the adventure</div>

    <div class="settings-group">
      <div class="srow">
        <div class="info"><div class="t">Theme</div><div class="d">How the realm looks</div></div>
        <div class="mini-seg" id="seg-theme">
          <button data-v="dark" class="${s.theme === "dark" ? "active" : ""}">Dark</button>
          <button data-v="light" class="${s.theme === "light" ? "active" : ""}">Light</button>
          <button data-v="system" class="${s.theme === "system" ? "active" : ""}">Auto</button>
        </div>
      </div>
      <div class="srow">
        <div class="info"><div class="t">Sound effects</div><div class="d">Rolls, fanfares, tiny dopamine</div></div>
        <label class="switch"><input type="checkbox" id="sw-sound" ${s.sound ? "checked" : ""}><span class="track"></span><span class="thumb"></span></label>
      </div>
      <div class="srow">
        <div class="info"><div class="t">Animations</div><div class="d">Reduce motion if you prefer calm</div></div>
        <div class="mini-seg" id="seg-motion">
          <button data-v="auto" class="${s.motion === "auto" ? "active" : ""}">Full</button>
          <button data-v="reduced" class="${s.motion === "reduced" ? "active" : ""}">Reduced</button>
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="srow">
        <div class="info"><div class="t">Custom quests</div><div class="d">Your own ideas, in the pool</div></div>
        <button class="btn small primary" id="btn-add-custom">+ Add</button>
      </div>
      <div class="custom-list">${customItems}</div>
    </div>

    <div class="settings-group">
      <details class="install-guide">
        <summary>
          <div class="info"><div class="t">📲 Install on your phone</div><div class="d">Home-screen app · works offline · auto-updates</div></div>
          <span class="chev">▾</span>
        </summary>
        <div class="ig-body">
          <b>iPhone / iPad</b>
          <ol><li>Open this page in <b>Safari</b></li><li>Tap the <b>Share</b> button</li><li>Tap <b>Add to Home Screen</b></li></ol>
          <b>Android</b>
          <ol><li>Open this page in <b>Chrome</b></li><li>Menu <b>⋮</b> → <b>Add to Home screen</b> (or tap the install prompt)</li></ol>
          <div class="ig-note">Once installed it opens full-screen like a real app, works with no internet, and picks up new versions automatically whenever you're online.</div>
        </div>
      </details>
    </div>

    <div class="settings-group">
      <div class="srow">
        <div class="info"><div class="t">Export save</div><div class="d">Download progress as a file</div></div>
        <button class="btn small" id="btn-export">Export</button>
      </div>
      <div class="srow">
        <div class="info"><div class="t">Import save</div><div class="d">Restore from an exported file</div></div>
        <button class="btn small" id="btn-import">Import</button>
        <input type="file" id="file-import" accept=".json,application/json" style="display:none">
      </div>
      <div class="srow">
        <div class="info"><div class="t">Copy save</div><div class="d">Copy progress as text — handy on phones</div></div>
        <button class="btn small" id="btn-copysave">Copy</button>
      </div>
      <div class="srow">
        <div class="info"><div class="t">Paste save</div><div class="d">Restore from copied save text</div></div>
        <button class="btn small" id="btn-pastesave">Paste</button>
      </div>
      <div class="srow">
        <div class="info"><div class="t">Storage</div><div class="d" id="storage-status">Checking…</div></div>
      </div>
      <div class="srow danger">
        <div class="info"><div class="t">Reset everything</div><div class="d">Erase all progress and settings</div></div>
        <button class="btn small danger-ghost" id="btn-reset">Reset</button>
      </div>
    </div>

    <div class="settings-group">
      <div class="about-box">
        <b>SideQuest v${APP_VERSION}</b> — boredom's natural predator.<br>
        ${(DB_SIDE.length + DB_LONG.length).toLocaleString()} quests built in (${DB_SIDE.length} side · ${DB_LONG.length} long) plus yours.<br>
        Progress saves automatically in this browser — use <b>Export</b> for a backup.<br>
        Tip: press <b>Space</b> on the Roll tab to roll. 🎲<br>
        <button class="linklike" id="btn-whatsnew">See what's new in v${APP_VERSION} →</button>
      </div>
    </div>`;

  // bind
  $$("#seg-theme button").forEach((b) => b.addEventListener("click", () => {
    s.theme = b.dataset.v; save(); applyTheme(); renderSettings(); sClick();
  }));
  $$("#seg-motion button").forEach((b) => b.addEventListener("click", () => {
    s.motion = b.dataset.v; save(); applyMotion(); renderSettings(); sClick();
  }));
  $("#sw-sound").addEventListener("change", (e) => {
    s.sound = e.target.checked; save();
    if (s.sound) sComplete();
  });
  $("#btn-add-custom").addEventListener("click", openCustomQuestModal);
  $$("[data-del]", v).forEach((b) => b.addEventListener("click", () => {
    state.player.customs = state.player.customs.filter((c) => c.id !== b.dataset.del);
    save(); renderSettings(); showToast("Custom quest deleted");
  }));
  $("#btn-export").addEventListener("click", exportSave);
  $("#btn-import").addEventListener("click", () => $("#file-import").click());
  $("#file-import").addEventListener("change", importSave);
  $("#btn-copysave").addEventListener("click", copySave);
  $("#btn-pastesave").addEventListener("click", openPasteImport);
  $("#btn-reset").addEventListener("click", confirmReset);
  $("#btn-whatsnew").addEventListener("click", openWhatsNew);
  fillStorageStatus();
}

async function fillStorageStatus() {
  let persisted = null, usage = null;
  try { if (navigator.storage?.persisted) persisted = await navigator.storage.persisted(); } catch (e) {}
  try { if (navigator.storage?.estimate) usage = (await navigator.storage.estimate()).usage; } catch (e) {}
  const el = $("#storage-status");
  if (!el) return; // user navigated away while we were checking
  const back = state.player.lastBackupAt
    ? new Date(state.player.lastBackupAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })
    : "never";
  let s = persisted === true ? "🛡️ Protected — browser won't auto-evict this save"
        : persisted === false ? "Best-effort — export a backup now and then"
        : "Saved in this browser";
  if (usage) s += ` · ${Math.max(1, Math.round(usage / 1024))} KB`;
  el.textContent = `${s} · last backup: ${back}`;
}

function openCustomQuestModal() {
  openModal(`
    <h3>Forge a custom quest</h3>
    <p class="m-desc">It joins the roll pool alongside the built-in quests.</p>
    <div class="field"><label>Title</label><input type="text" id="cq-title" maxlength="80" placeholder="The Great Sock Heist"></div>
    <div class="field"><label>Description</label><textarea id="cq-desc" maxlength="280" placeholder="What must be done, adventurer?"></textarea></div>
    <div class="field-row">
      <div class="field"><label>Category</label>
        <select id="cq-cat">${CAT_KEYS.map((k) => `<option value="${k}">${CATS[k].icon} ${CATS[k].label}</option>`).join("")}</select>
      </div>
      <div class="field"><label>Type</label>
        <select id="cq-type"><option value="side">⚡ Side quest</option><option value="long">🗻 Long quest</option></select>
      </div>
    </div>
    <div class="field-row">
      <div class="field"><label>Minutes (est.)</label><input type="number" id="cq-mins" min="5" max="480" value="20"></div>
      <div class="field"><label>Rarity</label>
        <select id="cq-rar">${RARITY.map((r, i) => `<option value="${i}" ${i === 1 ? "selected" : ""}>${r.name} · ${r.xp} XP</option>`).join("")}</select>
      </div>
    </div>
    <div class="m-actions">
      <button class="btn grow" id="cq-cancel">Cancel</button>
      <button class="btn primary grow" id="cq-save">Add to pool</button>
    </div>`);
  $("#cq-cancel").addEventListener("click", closeModal);
  $("#cq-save").addEventListener("click", () => {
    const title = $("#cq-title").value.trim();
    const desc = $("#cq-desc").value.trim();
    const cat = $("#cq-cat").value;
    const long = $("#cq-type").value === "long";
    const mins = Math.min(480, Math.max(5, parseInt($("#cq-mins").value, 10) || 20));
    const rarity = Math.min(4, Math.max(0, parseInt($("#cq-rar").value, 10) || 0));
    if (!title) { showToast("A quest needs a title"); return; }
    if (!desc) { showToast("A quest needs a description"); return; }
    if (!CAT_KEYS.includes(cat)) return;
    state.player.customs.push({
      id: "cu-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      title, desc, cat, rarity, mins, long,
    });
    state.player.customsMade++;
    save();
    closeModal();
    renderSettings();
    checkAchievements();
    showToast("✦ Quest forged and added to the pool!");
  });
}

function recordBackup() {
  state.player.lastBackupAt = Date.now();
  state.player.backups++;
  save();
  checkAchievements();
  if (currentTab === "settings") fillStorageStatus();
}

function exportSave() {
  try {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `sidequest-save-${dateStr().replace(/-/g, "")}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    showToast("💾 Save exported");
    recordBackup();
  } catch (e) {
    showToast("Export failed — browser blocked the download");
  }
}

async function copyTextToClipboard(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch (e) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (e2) { return false; }
  }
}

async function copySave() {
  if (!(await copyTextToClipboard(JSON.stringify(state)))) {
    showToast("Couldn't reach the clipboard — use Export instead");
    return;
  }
  showToast("📋 Save copied — paste it somewhere safe");
  recordBackup();
}

function openPasteImport() {
  openModal(`
    <h3>Paste a save</h3>
    <p class="m-desc">Paste the text from <b>Copy save</b> (or the contents of an exported file). Your current progress will be replaced.</p>
    <div class="field"><textarea id="ps-text" placeholder='{"v":1,…}' style="min-height:120px;font-size:12px;font-family:monospace"></textarea></div>
    <div class="m-actions">
      <button class="btn grow" id="ps-cancel">Cancel</button>
      <button class="btn primary grow" id="ps-go">Import</button>
    </div>`);
  $("#ps-cancel").addEventListener("click", closeModal);
  $("#ps-go").addEventListener("click", () => {
    try {
      const data = JSON.parse($("#ps-text").value.trim());
      if (!data || data.v !== 1 || typeof data.player !== "object") throw new Error("bad");
      applyImportedData(data);
    } catch (err) {
      showToast("That doesn't look like a SideQuest save");
    }
  });
}

function applyImportedData(data) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (err) { memStore = JSON.stringify(data); }
  state = loadState();
  closeModal();
  applyTheme(); applyMotion(); renderAll();
  showToast("✅ Save imported — welcome back, adventurer");
}

function importSave(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || data.v !== 1 || typeof data.player !== "object") throw new Error("bad");
      openModal(`
        <h3>Import this save?</h3>
        <p class="m-desc">Your current progress will be replaced by the imported file. This can't be undone.</p>
        <div class="m-actions">
          <button class="btn grow" id="im-no">Cancel</button>
          <button class="btn primary grow" id="im-yes">Import</button>
        </div>`);
      $("#im-no").addEventListener("click", closeModal);
      $("#im-yes").addEventListener("click", () => applyImportedData(data));
    } catch (err) {
      showToast("That file doesn't look like a SideQuest save");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
}

function confirmReset() {
  openModal(`
    <h3>Reset everything?</h3>
    <p class="m-desc">All XP, completions, streaks, trophies, custom quests, and settings will be erased. The void remembers nothing.</p>
    <div class="m-actions">
      <button class="btn grow" id="rs-no">Keep my legend</button>
      <button class="btn danger-ghost" id="rs-yes">Erase it all</button>
    </div>`);
  $("#rs-no").addEventListener("click", closeModal);
  $("#rs-yes").addEventListener("click", () => {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { memStore = null; }
    state = defaults();
    uiHome.phase = "idle"; uiHome.rolled = null;
    closeModal();
    applyTheme(); applyMotion(); renderAll();
    showToast("A fresh page. Roll when ready.");
  });
}

/* ───────────────────────── tabs / nav ───────────────────────── */
let currentTab = "home";
const RENDERERS = { home: renderHome, log: renderLog, trophies: renderTrophies, settings: renderSettings };

function setTab(name) {
  currentTab = name;
  $$(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${name}`));
  RENDERERS[name]();
  renderHeader();
}

function renderAll() {
  renderHeader();
  RENDERERS[currentTab]();
}

/* ───────────────────────── keyboard ───────────────────────── */
document.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const tag = (e.target.tagName || "").toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return;
  if (e.key === "Escape" && modalOpen()) { closeModal(); return; }
  if (modalOpen()) return;
  if (currentTab !== "home" || state.active) return;
  if (e.key === " " || e.key === "r" || e.key === "R") {
    e.preventDefault();
    if (uiHome.phase === "rolled") { state.player.rerolls++; save(); checkAchievements(); }
    doRoll();
  } else if (e.key === "Enter" && uiHome.phase === "rolled" && uiHome.rolled) {
    e.preventDefault();
    acceptQuest(uiHome.rolled);
  }
});

/* ───────────────────────── what's new ───────────────────────── */
function openWhatsNew() {
  openModal(`
    <div class="wn-head"><span class="wn-badge">v${APP_VERSION}</span><h3>What's new</h3></div>
    <div class="wn-list">
      ${WHATS_NEW.map(([ico, t, d]) => `<div class="wn-item"><span class="ico">${ico}</span><div><b>${t}</b><span>${d}</span></div></div>`).join("")}
    </div>
    <div class="m-actions">
      <button class="btn primary grow" id="wn-ok">Let's roll</button>
    </div>`);
  $("#wn-ok").addEventListener("click", closeModal);
}

/* ───────────────────────── backup reminder ───────────────────────── */
function maybeBackupNag() {
  const p = state.player;
  if (p.completions.length < 10) return;                              // not enough to lose yet
  if (p.lastBackupAt && Date.now() - p.lastBackupAt < 14 * 86400000) return;
  if (Date.now() - (p.lastBackupNag || 0) < 7 * 86400000) return;     // don't pester
  p.lastBackupNag = Date.now();
  save();
  showToast("🛟 Adventurer's insurance: back up your save in Settings → Export");
}

/* ───────────────────────── init ───────────────────────── */
$$(".tab-btn").forEach((b) => b.addEventListener("click", () => { setTab(b.dataset.tab); sClick(); }));
applyTheme();
applyMotion();
renderAll();

// stash a known-good copy of the save — loadState falls back to it if the main save corrupts
try { localStorage.setItem(BAK_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
if (recoveredFromBackup) {
  save(); // repair the main save right away
  showToast("🛟 Main save was corrupted — restored from automatic backup");
}

// ask the browser not to evict our storage under pressure (best-effort, silent)
try { navigator.storage?.persist?.().catch(() => {}); } catch (e) {}

// offline support + auto-update when served over http(s); no-op for the single-file version
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

// version bookkeeping: returning players get the changelog, fresh installs skip it
if (state.lastVersion !== APP_VERSION) {
  const showChangelog = !isFreshInstall;
  state.lastVersion = APP_VERSION;
  save();
  if (showChangelog) setTimeout(openWhatsNew, 450);
}

setTimeout(() => { if (!modalOpen()) maybeBackupNag(); }, 2800);

/* debug / tinkering handle */
window.SQ = {
  get state() { return state; },
  save, renderAll, checkAchievements,
  quests: { side: DB_SIDE, long: DB_LONG },
};
