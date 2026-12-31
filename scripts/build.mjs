// Builds every image used by the profile README into ../assets.
//
//   node scripts/build.mjs
//
// It needs a GitHub token to read the contribution calendars. It uses GH_TOKEN
// or GITHUB_TOKEN if set, otherwise it asks the GitHub CLI (`gh auth token`).
// No dependencies. Icons are vendored in scripts/icons.json.

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets');
const ICONS = JSON.parse(readFileSync(join(ROOT, 'scripts', 'icons.json'), 'utf8'));

// ---------------------------------------------------------------- content ---

// The heatmap and the month chart add these calendars together.
const ACCOUNTS = [
  { login: 'Yadav-Rana', key: 'personal' },
  { login: 'Yadav-Lexi', key: 'work' },
];

const HEADER = {
  eyebrow: 'NAMASTE, I AM',
  name: 'Yadav Rana',
  role: "Founding full-stack engineer at Lexi (YC '25)",
  lines: [
    'web, mobile, backend and AI agents',
    '1,000+ pull requests merged since July 2025',
    'learning AI engineering, one build at a time',
  ],
};

const BUTTONS = [
  { slug: 'portfolio', label: 'Portfolio', icon: 'globe', primary: true },
  { slug: 'linkedin', label: 'LinkedIn', icon: 'user-round' },
  { slug: 'email', label: 'Email', icon: 'mail' },
];

// GitHub cannot show these for private repositories, so they are typed in
// here from my own count and rounded down. Update them by hand.
const RECORD = {
  eyebrow: 'AT LEXI, JULY 2025 TO DECEMBER 2026',
  tiles: [
    ['1,000+', 'pull requests merged', 'since July 2025'],
    ['8,500+', 'commits', 'on 7 of every 10 days'],
    ['20+', 'codebases', 'web, mobile, backend, AI'],
    ['140+', 'production releases', 'across 8 of them'],
  ],
};

const HEATMAP_WEEKS = 75;

// Labels pinned to a month on the long timeline.
const MILESTONES = [
  { month: '2024-06', label: 'MERN training', row: 0 },
  { month: '2024-09', label: 'First internship', row: 1 },
  { month: '2025-07', label: 'Joined Lexi', row: 0 },
];

const PROJECTS = [
  {
    slug: 'learninsight', icon: 'book-open', eyebrow: 'AI · EDTECH', title: 'LearnInsight', status: 'public',
    text: 'Teachers upload a syllabus and Gemini turns it into quizzes. Every teacher runs a private classroom and sees where each student is stuck.',
    stack: 'Next.js · TypeScript · Express · MongoDB · Gemini',
  },
  {
    slug: 'sehat-sathi', icon: 'heart-pulse', eyebrow: 'MCA CAPSTONE · HEALTH', title: 'Sehat Sathi', status: 'public',
    text: 'Reads messy lab reports and prescriptions, logs vitals by voice, and gives your doctor a clear trend summary. In progress.',
    stack: 'Next.js · FastAPI · Postgres · OCR · Whisper',
  },
  {
    slug: 'ids-with-ml', icon: 'radar', eyebrow: 'MACHINE LEARNING · SECURITY', title: 'IDS with ML', status: 'public',
    text: 'Flags network traffic as normal or attack. A Random Forest pipeline on NSL-KDD, cut from 122 features to 25, behind a FastAPI service.',
    stack: 'Python · scikit-learn · FastAPI · React',
  },
  {
    slug: 'mini-waf', icon: 'shield-check', eyebrow: 'WEB SECURITY', title: 'Mini Web Application Firewall', status: 'private',
    text: 'A reverse proxy that inspects every request and response: SQL injection, XSS, path traversal, rate limits and data-leak masking.',
    stack: 'Python · Flask · Docker',
  },
];

// [label, icon]. A bare name is a Simple Icons brand mark, "l:" is a Lucide icon.
const STACK = [
  { slug: 'frontend', title: 'FRONTEND & MOBILE', items: [['React', 'react'], ['Next.js', 'nextdotjs'], ['TypeScript', 'typescript'], ['Tailwind CSS', 'tailwindcss'], ['Redux Toolkit', 'redux'], ['TanStack Query', 'reactquery'], ['React Native', 'react'], ['Expo', 'expo'], ['Framer Motion', 'framer']] },
  { slug: 'backend', title: 'BACKEND & DATA', items: [['Python', 'python'], ['FastAPI', 'fastapi'], ['SQLAlchemy', 'sqlalchemy'], ['Pydantic', 'pydantic'], ['PostgreSQL', 'postgresql'], ['MongoDB', 'mongodb'], ['Node.js', 'nodedotjs'], ['Express', 'express'], ['Socket.IO', 'socketdotio']] },
  { slug: 'ai', title: 'AI & AGENTS', items: [['LangGraph', 'langgraph'], ['LangChain', 'langchain'], ['Gemini', 'googlegemini'], ['Claude', 'anthropic'], ['OpenAI', 'l:sparkles'], ['Claude Code', 'claude'], ['Codex', 'l:square-terminal'], ['Cursor', 'cursor'], ['Antigravity', 'l:orbit']] },
  { slug: 'shipping', title: 'TESTING & SHIPPING', items: [['pytest', 'pytest'], ['Vitest', 'vitest'], ['Jest', 'jest'], ['Playwright', 'l:drama'], ['Docker', 'docker'], ['Azure', 'l:cloud'], ['Vercel', 'vercel'], ['Figma', 'figma'], ['Tauri + Rust', 'tauri']] },
];

// Small accent icons used beside headings and list rows in the README.
const README_ICONS = {
  now: 'zap', activity: 'chart-column', projects: 'moon-star', stack: 'layers', journey: 'route',
  web: 'app-window', agents: 'bot', backend: 'server', mobile: 'smartphone', site: 'globe', more: 'puzzle',
};

// ----------------------------------------------------------------- design ---

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";
const SERIF = "Georgia,'Times New Roman',serif";

// Colours follow the portfolio. The four-step ramps are checked for contrast
// and even lightness steps against each card colour.
const THEMES = {
  light: {
    card: '#F4EFE3', panel: '#E9E1CF', border: 'rgba(28,25,19,0.12)',
    ink: '#1C1913', muted: '#635C4F', faint: '#6D6659',
    accent: '#C9501A', onAccent: '#FFFFFF',
    grid: 'rgba(28,25,19,0.10)', axis: 'rgba(28,25,19,0.30)',
    empty: '#E4DBC8', ramp: ['#DE9259', '#C9501A', '#9A3D10', '#5E2206'], bar: '#C9501A',
  },
  dark: {
    card: '#1C1C17', panel: '#29291F', border: 'rgba(240,238,232,0.14)',
    ink: '#F0EEE8', muted: '#A5A298', faint: '#86837A',
    accent: '#F97316', onAccent: '#11110E',
    grid: 'rgba(240,238,232,0.10)', axis: 'rgba(240,238,232,0.28)',
    empty: '#2B2B23', ramp: ['#83401A', '#B4561B', '#E57320', '#FFB070'], bar: '#E57320',
  },
};
const NEUTRAL_ACCENT = '#E0601F'; // readable on both the light and dark page

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r1 = (n) => Math.round(n * 10) / 10;
const iso = (d) => d.toISOString().slice(0, 10);
const day = (s) => new Date(s + 'T00:00:00Z');
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);

function icon(name, x, y, size, color) {
  if (name.startsWith('l:')) return lucide(name.slice(2), x, y, size, color);
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24"><path fill="${color}" d="${ICONS.simple[name]}"/></svg>`;
}
function lucide(name, x, y, size, color, extra = '') {
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${extra}>${ICONS.lucide[name]}</svg>`;
}
function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line && (line + ' ' + word).length > max) { lines.push(line); line = word; } else line = line ? line + ' ' + word : word;
  }
  if (line) lines.push(line);
  return lines;
}
const svgOpen = (w, h, label) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">`;
const cardRect = (w, h, t, r = 14) => `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${r}" fill="${t.card}" stroke="${t.border}"/>`;
const REDUCED = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';

// ------------------------------------------------------------------- data ---

function token() {
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
}
async function gql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${TOKEN}`, 'content-type': 'application/json', 'user-agent': 'profile-readme-build' },
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(body.errors ?? body)}`);
  return body.data;
}
// Returns Map(date -> count) for every day GitHub reports for this login.
async function calendar(login, now) {
  const years = (await gql('query($login:String!){user(login:$login){contributionsCollection{contributionYears}}}', { login })).user.contributionsCollection.contributionYears;
  const days = new Map();
  for (const year of years) {
    const from = `${year}-01-01T00:00:00Z`;
    const to = year === now.getUTCFullYear() ? now.toISOString() : `${year}-12-31T23:59:59Z`;
    const data = await gql('query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}', { login, from, to });
    for (const week of data.user.contributionsCollection.contributionCalendar.weeks) for (const d of week.contributionDays) days.set(d.date, d.contributionCount);
  }
  return days;
}

function summarise(byAccount, today) {
  const total = (date) => ACCOUNTS.reduce((sum, a) => sum + (byAccount[a.key].get(date) ?? 0), 0);

  // Whole weeks, Sunday first, ending with the current week.
  const firstSunday = addDays(today, -today.getUTCDay() - (HEATMAP_WEEKS - 1) * 7);
  const days = [];
  for (let d = firstSunday; d <= today; d = addDays(d, 1)) days.push({ date: d, count: total(iso(d)) });

  // Every month since the first contribution on either account.
  const first = ACCOUNTS.flatMap((a) => [...byAccount[a.key]].filter(([, c]) => c > 0).map(([d]) => d)).sort()[0];
  const months = [];
  for (let y = +first.slice(0, 4), m = +first.slice(5, 7); y < today.getUTCFullYear() || (y === today.getUTCFullYear() && m <= today.getUTCMonth() + 1); m === 12 ? (y++, m = 1) : m++) {
    months.push({ key: `${y}-${String(m).padStart(2, '0')}`, year: y, month: m, count: 0 });
  }
  const monthIndex = new Map(months.map((m, i) => [m.key, i]));
  for (const a of ACCOUNTS) for (const [date, count] of byAccount[a.key]) { const i = monthIndex.get(date.slice(0, 7)); if (i !== undefined) months[i].count += count; }

  return { today, days, months };
}

// ------------------------------------------------------------------ cards ---

// The scene on the right is drawn on one dot grid. Everything that moves does
// so in whole grid steps, the way a dot-matrix display would.
function header(t) {
  const W = 840, H = 230, pitch = 9, x0 = 436, y0 = 14, cols = 45, rows = 24;
  const at = (i, j) => [x0 + i * pitch, y0 + j * pitch];
  const sun = { i: 25, j: 9, reach: 30, drop: 13 }; // centre, size and travel in grid steps
  const near = (x) => 188 - 17 * Math.sin((x - x0) / 55 + 4.3) - 6 * Math.sin((x - x0) / 19 + 1);
  const far = (x) => 146 - 25 * Math.sin((x - x0) / 80 + 3.9) - 8 * Math.sin((x - x0) / 27 + 0.4);

  let sky = '', cover = '', farHills = '', nearHills = '', sunDots = '';
  for (let j = 0; j < rows; j++) sky += `<path d="M${x0} ${y0 + j * pitch}H${x0 + (cols - 1) * pitch}"/>`;
  for (let i = 0; i < cols; i++) {
    let f = '', n = '';
    for (let j = 0; j < rows; j++) {
      const [x, y] = at(i, j);
      if (y >= near(x)) n += `<circle cx="${x}" cy="${y}" r="2.3"/>`;
      else if (y >= far(x)) f += `<circle cx="${x}" cy="${y}" r="1.7"/>`;
      else continue;
      cover += `<circle cx="${x}" cy="${y}" r="3.5"/>`; // hides the sun where it passes behind a hill
    }
    if (f) farHills += `<g class="lit" style="animation-delay:${600 + i * 120}ms">${f}</g>`;
    if (n) nearHills += `<g class="lit" style="animation-delay:${i * 120}ms">${n}</g>`;
  }
  for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) {
    if (a * a + b * b > sun.reach) continue;
    const [x, y] = at(sun.i + a, sun.j + b);
    sunDots += `<circle cx="${x}" cy="${y}" r="2.9" style="animation-delay:${Math.round(Math.hypot(a, b) * 420)}ms"/>`;
  }
  const stars = [[3, 2], [9, 5], [15, 1], [18, 7], [36, 3], [41, 8], [33, 11], [6, 10], [39, 1], [12, 12]]
    .map(([i, j], n) => `<circle class="star" cx="${at(i, j)[0]}" cy="${at(i, j)[1]}" r="1.9" style="animation-delay:${r1(n * 0.6)}s"/>`).join('');
  // A falling star: a head and a fading tail that step down one diagonal.
  const comet = (i, j, seconds, delay) => {
    const dots = [0, 1, 2, 3].map((k) => { const [x, y] = at(i - k, j - k); return `<circle cx="${x}" cy="${y}" r="${k ? 1.7 : 2.3}" fill="${k ? t.ink : t.accent}" opacity="${[1, 0.55, 0.32, 0.16][k]}"/>`; }).join('');
    return `<g class="comet" style="animation-duration:${seconds}s;animation-delay:${delay}s">${dots}</g>`;
  };
  const lines = HEADER.lines.map((line, n) => `<text class="rot rot${n + 1}" x="40" y="194" font-family="${MONO}" font-size="13" fill="${t.muted}"><tspan fill="${t.accent}" font-weight="700">&gt;</tspan> ${esc(line)}</text>`).join('');

  return `${svgOpen(W, H, `${HEADER.name}. ${HEADER.role}.`)}
<style>
.rot{opacity:0;animation:rot 12s infinite}.rot1{opacity:1}.rot2{animation-delay:4s}.rot3{animation-delay:8s}
@keyframes rot{0%{opacity:0;transform:translateY(7px)}4%,30%{opacity:1;transform:translateY(0)}34%,100%{opacity:0;transform:translateY(-7px)}}
.rise{animation:rise 1.1s cubic-bezier(.16,1,.3,1) both}
@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.sun{animation:day 44s linear infinite}
@keyframes day{0%{transform:translateY(${sun.drop * pitch}px);opacity:0;animation-timing-function:steps(${sun.drop},end)}10%{transform:translateY(0);opacity:1}86%{transform:translateY(0);opacity:1;animation-timing-function:steps(${sun.drop},end)}96%,100%{transform:translateY(${sun.drop * pitch}px);opacity:0}}
.sun circle{animation:glow 5.4s ease-in-out infinite}
@keyframes glow{0%,100%{opacity:1}50%{opacity:.68}}
.lit{animation:sweep 11s ease-in-out infinite}
@keyframes sweep{0%,22%,100%{opacity:1}11%{opacity:.5}}
.star{animation:twinkle 5.6s ease-in-out infinite}
@keyframes twinkle{0%,100%{opacity:.12}50%{opacity:1}}
.comet{opacity:0;animation-name:fall,flash;animation-iteration-count:infinite;animation-timing-function:linear}
@keyframes fall{0%{transform:translate(0,0);animation-timing-function:steps(11,end)}12%,100%{transform:translate(${11 * pitch}px,${11 * pitch}px)}}
@keyframes flash{0%,12%,100%{opacity:0}1%,10%{opacity:1}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.rot2,.rot3{opacity:0}}
</style>
<defs>
<clipPath id="clip"><rect width="${W}" height="${H}" rx="16"/></clipPath>
<clipPath id="sky"><rect x="${x0 - 10}" width="${W - x0 + 10}" height="${y0 + (rows - 1) * pitch + 4}"/></clipPath>
<linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset=".42" stop-color="#fff"/></linearGradient>
<mask id="left" maskUnits="userSpaceOnUse" x="${x0 - 10}" y="0" width="${W - x0 + 10}" height="${H}"><rect x="${x0 - 10}" width="${W - x0 + 10}" height="${H}" fill="url(#fade)"/></mask>
</defs>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.card}" stroke="${t.border}"/>
<g clip-path="url(#clip)"><g mask="url(#left)">
<g stroke="${t.ink}" stroke-opacity=".2" stroke-width="2.1" stroke-linecap="round" stroke-dasharray="0 ${pitch}">${sky}</g>
<g fill="${t.accent}">${stars}</g>
${comet(33, 0, 17, 5)}${comet(7, 1, 23, 13)}
<g clip-path="url(#sky)"><g class="sun" fill="${t.accent}">${sunDots}</g></g>
<g fill="${t.card}">${cover}</g>
<g fill="${t.ink}" fill-opacity=".42">${farHills}</g>
<g fill="${t.ink}" fill-opacity=".86">${nearHills}</g>
</g></g>
<g class="rise">
<text x="40" y="64" font-family="${MONO}" font-size="11" letter-spacing="2.6" fill="${t.faint}">${esc(HEADER.eyebrow)}</text>
<text x="38" y="126" font-family="${SERIF}" font-size="62" letter-spacing="-1.2" fill="${t.ink}">${esc(HEADER.name)}</text>
<text x="40" y="160" font-family="${SANS}" font-size="17" fill="${t.muted}">${esc(HEADER.role)}</text>
</g>
${lines}
</svg>`;
}

// The mascot from my portfolio: a penguin on a round dot-matrix screen. The
// dots never move, they only grow and shrink. It is the same model the site
// uses (a handful of ovals posed by maths), played through a fixed script of
// what it does there when left alone, then baked into one animation per dot.
// The screen is paper-coloured in light and dark mode alike, as on the site.
function penguin() {
  const t = THEMES.light;
  const GRID = 26, HALF = GRID / 2, GROUND = 22.6, SCALE = 0.92, EDGE = 0.9;
  // A coarse unit keeps every radius a whole number, which keeps the file small.
  const pitch = 100, S = GRID * pitch, full = pitch * 0.47, faint = pitch * 0.13;
  const LOOP = 20, RATE = 60, EVERY = 6; // seconds, physics steps a second, steps per sample
  const TAU = Math.PI * 2;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const cover = (d) => clamp(0.5 - d / EDGE, 0, 1);
  const oval = (x, y, cx, cy, rx, ry) => (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * Math.min(rx, ry);
  const smooth = (lo, hi, v) => { const k = clamp((v - lo) / (hi - lo), 0, 1); return k * k * (3 - 2 * k); };
  const ease = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));

  // What it does, in seconds from the start of the loop.
  const HOPS = [0.5, 11];
  const BLINKS = [1.8, 5.8, 8.9, 14.4, 18.6];
  const ACTS = [
    { kind: 'look', from: 2.4, to: 3.9, side: 1 },
    { kind: 'flap', from: 4.6, to: 5.3 },
    { kind: 'wander', from: 6.2, to: 8.4, home: 2.2 },
    { kind: 'look', from: 9.2, to: 10.7, side: -1 },
    { kind: 'wander', from: 11.8, to: 14, home: 0 },
  ];
  const FLING = [15.2, 16.1]; // as if the page were flung: it drops onto its belly and slides

  const dots = [];
  for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
    if (Math.hypot(i + 0.5 - HALF, j + 0.5 - HALF) <= HALF - 0.75) dots.push({ x: i + 0.5, y: j + 0.5, ink: [], orange: [] });
  }

  // The size of every dot for one pose.
  function sample(p) {
    const angle = p.roll + p.tilt * 1.32, cos = Math.cos(angle), sin = Math.sin(angle);
    const lift = 8 * SCALE * Math.abs(p.tilt), ox = HALF + p.x, oy = GROUND - p.hop + lift * 0.25;
    const tall = p.squash, wide = 1 / Math.sqrt(tall);
    const lx = p.lookX, ly = p.lookY, headX = lx * 0.55, headY = -15.4 + ly * 0.35, eyeX = 1.9, open = 1 - p.blink;
    const aL = 0.3 + p.flapL * 1.5, aR = 0.3 + p.flapR * 1.5;
    const flipper = (u, v, side, dx, dy) => {
      const wx = u - (side * 5 + dx * 3.3), wy = v - (-12.2 + dy * 3.3);
      return (Math.hypot((wx * dx + wy * dy) / 3.8, (wx * -dy + wy * dx) / 1.2) - 1) * 1.2;
    };
    for (const d of dots) {
      const rx = d.x - ox, ry = d.y - (oy - lift);
      const u = (rx * cos + ry * sin) / wide / SCALE, v = (-rx * sin + ry * cos - lift) / tall / SCALE;
      const dark = Math.max(
        cover(oval(u, v, 0, -7.9, 6, 7.7)), cover(oval(u, v, headX, headY, 4.7, 4.6)),
        cover(flipper(u, v, -1, -Math.sin(aL), Math.cos(aL))), cover(flipper(u, v, 1, Math.sin(aR), Math.cos(aR))),
      );
      const belly = cover(oval(u, v, lx * 0.35, -6.4, 3.9, 5.3)); // small dots, a lighter tone than the back
      const eyes = open * Math.max(
        cover(oval(u, v, headX - eyeX + lx * 0.9, headY + 0.1 + ly * 0.7, 1.05, 1.05)),
        cover(oval(u, v, headX + eyeX + lx * 0.9, headY + 0.1 + ly * 0.7, 1.05, 1.05)),
      );
      const orange = Math.max(
        cover(oval(u, v, headX + lx * 0.9, headY + 2.4 + ly * 0.5, 1.4, 0.95)),
        cover(oval(u, v, -2.7, -0.3 - p.stepL * 1.4, 1.9, 1)), cover(oval(u, v, 2.7, -0.3 - p.stepR * 1.4, 1.9, 1)),
      );
      const ink = dark * (1 - belly * 0.88) * (1 - eyes) * (1 - orange);
      d.orange.push(orange > 0.12 ? full * Math.sqrt(orange) : 0);
      d.ink.push(orange <= 0.12 && ink > 0.05 ? full * Math.sqrt(ink) : 0);
    }
  }

  // Play the script through the same easing and hop physics as the site.
  const p = { x: 0, hop: 0, roll: 0, tilt: 0, squash: 1, lookX: 0, lookY: 0, blink: 0, flapL: 0, flapR: 0, stepL: 0, stepR: 0 };
  let speed = 0, stride = 0, walk = 0, rise = 0, squashSpeed = 0, home = 0;
  const dt = 1 / RATE;
  for (let n = 0; n <= LOOP * RATE; n++) {
    const now = n * dt;
    if (n % EVERY === 0) sample(p);
    if (HOPS.some((h) => Math.abs(h - now) < dt / 2) && p.hop < 0.05) rise = 15;
    const act = ACTS.find((a) => now >= a.from && now < a.to);
    const flung = now >= FLING[0] && now < FLING[1];
    speed = ease(speed, flung ? 4.6 : 0, flung ? 30 : 9, dt);
    if (flung) stride += speed * 1000 * dt * 0.032;
    walk = ease(walk, flung ? 1 : 0, flung ? 14 : 6, dt);
    const sliding = smooth(2.2, 4.2, Math.abs(speed)) * Math.sign(speed);
    p.tilt = ease(p.tilt, sliding, sliding ? 10 : 4.5, dt);
    const upright = 1 - Math.abs(p.tilt);
    let look = 0, flap = 0, strolling = false;
    if (act) {
      const k = (now - act.from) / (act.to - act.from);
      if (act.kind === 'look') look = Math.sin(k * TAU) * act.side;
      if (act.kind === 'flap') flap = Math.sin(k * Math.PI * 4) > 0 ? 1 : 0;
      if (act.kind === 'wander') { home = act.home; strolling = Math.abs(p.x - home) > 0.15; }
    }
    if (strolling) { stride += dt * 9; p.x += Math.sign(home - p.x) * dt * 2.6; }
    else if (!act || act.kind !== 'wander') { if (flung) home = 0; p.x = ease(p.x, home - p.tilt * 1.5, 5, dt); }
    const gait = Math.max(walk, strolling ? 1 : 0) * upright, swing = Math.sin(stride);
    p.roll = ease(p.roll, swing * 0.17 * gait, 22, dt);
    p.stepL = ease(p.stepL, Math.max(0, swing) * gait, 26, dt);
    p.stepR = ease(p.stepR, Math.max(0, -swing) * gait, 26, dt);
    p.lookX = ease(p.lookX, flung ? 0 : look, 11, dt);
    p.lookY = ease(p.lookY, flung ? clamp(speed * 1.6, -1, 1) : 0, 11, dt);
    const raised = Math.max(p.hop > 0.3 ? 1 : 0, Math.abs(p.tilt) * 0.22, flap);
    p.flapL = ease(p.flapL, Math.max(raised, Math.max(0, -swing) * gait * 0.35), 20, dt);
    p.flapR = ease(p.flapR, Math.max(raised, Math.max(0, swing) * gait * 0.35), 20, dt);
    if (rise !== 0 || p.hop > 0) {
      rise -= 62 * dt; p.hop += rise * dt;
      if (p.hop <= 0) { if (rise < -5) squashSpeed -= 2.6; p.hop = 0; rise = 0; } // lands with a squash
    }
    squashSpeed += (1 - p.squash) * 260 * dt; squashSpeed *= Math.exp(-13 * dt);
    p.squash = clamp(p.squash + squashSpeed * dt, 0.7, 1.25);
    p.blink = BLINKS.some((b) => now >= b && now < b + 0.13) ? 1 : 0;
  }

  // Keep only the samples needed to redraw a dot's size to within a hair.
  const TOLERANCE = pitch * 0.04;
  function keys(series) {
    const last = series.length - 1, keep = new Set([0, last]);
    const split = (a, b) => {
      let worst = 0, at = -1;
      for (let k = a + 1; k < b; k++) {
        const err = Math.abs(series[k] - (series[a] + ((series[b] - series[a]) * (k - a)) / (b - a)));
        if (err > worst) { worst = err; at = k; }
      }
      if (worst > TOLERANCE) { keep.add(at); split(a, at); split(at, b); }
    };
    split(0, last);
    return [...keep].sort((a, b) => a - b);
  }
  const at = (d) => `cx="${d.x * pitch}" cy="${d.y * pitch}"`;
  const live = (layer) => dots.map((d) => {
    const series = d[layer], last = series.length - 1;
    series[last] = series[0]; // the loop closes exactly
    const lo = Math.min(...series), hi = Math.max(...series);
    if (hi < 1) return '';
    if (hi - lo < TOLERANCE) return `<circle ${at(d)} r="${Math.round(series[0])}"/>`;
    const k = keys(series);
    return `<circle ${at(d)} r="${Math.round(series[0])}"><animate attributeName="r" dur="${LOOP}s" repeatCount="indefinite" keyTimes="${k.map((n) => +(n / last).toFixed(3)).join(';')}" values="${k.map((n) => Math.round(series[n])).join(';')}"/></circle>`;
  }).join('');
  const still = (layer) => dots.map((d) => (d[layer][0] >= 1 ? `<circle ${at(d)} r="${Math.round(d[layer][0])}"/>` : '')).join('');
  // The unlit dots: one dashed line per row, with a dot at every grid step.
  let lattice = '';
  for (let j = 0; j < GRID; j++) {
    const row = dots.filter((d) => d.y === j + 0.5);
    if (row.length) lattice += `<path d="M${row[0].x * pitch} ${row[0].y * pitch}H${row.at(-1).x * pitch}"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" viewBox="0 0 ${S} ${S}" role="img" aria-label="A dot-matrix penguin that blinks, looks around, waddles, hops and slides on its belly">
<style>.still{display:none}@media (prefers-reduced-motion:reduce){.live{display:none}.still{display:inline}}</style>
<circle cx="${S / 2}" cy="${S / 2}" r="${S / 2 - 10}" fill="${t.card}" stroke="${t.ink}" stroke-width="15"/>
<g stroke="${t.ink}" stroke-opacity=".2" stroke-width="${faint * 2}" stroke-linecap="round" stroke-dasharray="0 ${pitch}">${lattice}</g>
<g class="live"><g fill="${t.ink}">${live('ink')}</g><g fill="${t.accent}">${live('orange')}</g></g>
<g class="still"><g fill="${t.ink}">${still('ink')}</g><g fill="${t.accent}">${still('orange')}</g></g>
</svg>`;
}

function activity(t, s) {
  const W = 840, P = 28;
  let out = '';

  // -- headline numbers
  RECORD.tiles.forEach(([value, label, note], i) => {
    const x = P + i * 196;
    out += `<g class="tile" style="animation-delay:${i * 90}ms"><text x="${x}" y="92" font-family="${SANS}" font-size="32" font-weight="600" letter-spacing="-0.6" fill="${t.ink}">${esc(value)}</text>`
      + `<text x="${x}" y="114" font-family="${SANS}" font-size="13" font-weight="600" fill="${t.ink}">${esc(label)}</text>`
      + `<text x="${x}" y="132" font-family="${SANS}" font-size="12" fill="${t.muted}">${esc(note)}</text></g>`;
  });

  // -- one square per day, a column per week (Sunday at the top)
  const gx = P + 34, gy = 184, weeks = Math.ceil(s.days.length / 7);
  const pitch = Math.min(14, Math.floor(((W - P - gx) / weeks) * 2) / 2), cell = pitch - 2;
  const counts = s.days.filter((d) => d.count > 0).map((d) => d.count).sort((a, b) => a - b);
  const q = (p) => counts[Math.min(counts.length - 1, Math.floor(p * counts.length))] ?? 1;
  const cuts = [q(0.25), q(0.5), q(0.75)];
  const level = (c) => (c <= cuts[0] ? 0 : c <= cuts[1] ? 1 : c <= cuts[2] ? 2 : 3);
  let lastMonth = -1, lastLabelX = -100;
  for (let w = 0; w < weeks; w++) {
    const week = s.days.slice(w * 7, w * 7 + 7), x = r1(gx + w * pitch);
    const squares = week.map((d, row) => `<rect x="${x}" y="${r1(gy + row * pitch)}" width="${cell}" height="${cell}" rx="2" fill="${d.count ? t.ramp[level(d.count)] : t.empty}"/>`).join('');
    out += `<g class="wk" style="animation-delay:${200 + w * 12}ms">${squares}</g>`;
    const end = week[week.length - 1].date, month = end.getUTCMonth();
    if (month === lastMonth) continue;
    if (x - lastLabelX > 34 && x < W - P - 30) {
      const year = lastMonth === -1 || month === 0 ? ` '${String(end.getUTCFullYear()).slice(2)}` : '';
      out += `<text x="${x}" y="${gy - 9}" font-family="${SANS}" font-size="11" fill="${t.muted}">${MONTHS[month]}${year}</text>`;
      lastLabelX = x;
    }
    lastMonth = month;
  }
  [['Mon', 1], ['Wed', 3], ['Fri', 5]].forEach(([name, row]) => { out += `<text x="${P}" y="${r1(gy + row * pitch + cell - 0.5)}" font-family="${SANS}" font-size="10" fill="${t.muted}">${name}</text>`; });

  const ly = gy + 7 * pitch + 10;
  out += `<text x="${gx}" y="${ly + 9}" font-family="${SANS}" font-size="12" fill="${t.muted}">One square is one day, with my personal and work accounts added together.</text>`;
  const lx = W - P - 5 * 13 - 36;
  out += `<text x="${lx - 8}" y="${ly + 9}" text-anchor="end" font-family="${SANS}" font-size="11" fill="${t.muted}">Less</text>`;
  [t.empty, ...t.ramp].forEach((c, i) => { out += `<rect x="${lx + i * 13}" y="${ly}" width="10" height="10" rx="2" fill="${c}"/>`; });
  out += `<text x="${lx + 5 * 13 + 4}" y="${ly + 9}" font-family="${SANS}" font-size="11" fill="${t.muted}">More</text>`;

  // -- the shape of every month since the first contribution. Bars only: the
  //    numbers that matter are the ones at the top of the card.
  const divider = ly + 32;
  out += `<path d="M${P} ${divider}H${W - P}" stroke="${t.grid}"/>`;
  const firstMonth = s.months[0];
  out += `<text x="${P}" y="${divider + 30}" font-family="${MONO}" font-size="11" letter-spacing="2.2" fill="${t.faint}">MONTH BY MONTH SINCE ${MONTHS_LONG[firstMonth.month - 1].toUpperCase()} ${firstMonth.year}</text>`;
  const pTop = divider + 50, pH = 88, base = pTop + pH, slot = (W - 2 * P) / s.months.length, bw = Math.min(12, slot - 5);
  const max = Math.max(...s.months.map((m) => m.count));
  const yOf = (v) => base - (v / max) * (pH - 14);
  const xOf = (i) => P + i * slot + (slot - bw) / 2;
  out += `<path d="M${P} ${base}H${W - P}" stroke="${t.axis}"/>`;
  s.months.forEach((m, i) => {
    if (m.month === 1 || i === 0) {
      out += `<path d="M${r1(P + i * slot)} ${base}v5" stroke="${t.axis}"/>`;
      out += `<text x="${r1(P + i * slot + 4)}" y="${base + 18}" font-family="${SANS}" font-size="11" fill="${t.muted}">${m.year}</text>`;
    }
    if (!m.count) return;
    const h = Math.max(1.5, base - yOf(m.count)), x = r1(xOf(i)), y = r1(base - h), r = Math.min(4, h, bw / 2);
    out += `<path class="bar" style="animation-delay:${500 + i * 22}ms" d="M${x} ${base}V${r1(y + r)}Q${x} ${y} ${r1(x + r)} ${y}H${r1(x + bw - r)}Q${r1(x + bw)} ${y} ${r1(x + bw)} ${r1(y + r)}V${base}Z" fill="${t.bar}"/>`;
  });
  for (const mark of MILESTONES) {
    const i = s.months.findIndex((m) => m.key === mark.month);
    if (i < 0) continue;
    const x = r1(xOf(i) + bw / 2), y = pTop + 6 + mark.row * 17;
    out += `<path d="M${x} ${y - 4}V${r1(yOf(s.months[i].count) - 4)}" stroke="${t.axis}"/><circle cx="${x}" cy="${y - 4}" r="2.5" fill="${t.ink}"/>`;
    out += `<text x="${x + 8}" y="${y}" font-family="${SANS}" font-size="11.5" fill="${t.ink}">${esc(mark.label)}</text>`;
  }

  const H = base + 38;
  const label = `${RECORD.tiles.map(([value, name]) => `${value} ${name}`).join(', ')}. Below, a day-by-day heatmap of the last ${weeks} weeks and a month-by-month chart since ${firstMonth.year}.`;
  return `${svgOpen(W, H, label)}
<style>
.tile{animation:up .7s cubic-bezier(.16,1,.3,1) both}
.wk{animation:up .5s ease-out both}
@keyframes up{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
.bar{transform-box:fill-box;transform-origin:50% 100%;animation:grow .8s cubic-bezier(.16,1,.3,1) both}
@keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
${REDUCED}
</style>
${cardRect(W, H, t, 16)}
<text x="${P}" y="42" font-family="${MONO}" font-size="11" letter-spacing="2.2" fill="${t.faint}">${esc(RECORD.eyebrow)}</text>
${out}
</svg>`;
}

function project(t, p) {
  const W = 416, H = 204, P = 24;
  const text = wrap(p.text, 56).slice(0, 4).map((line, i) => `<text x="${P}" y="${112 + i * 20}" font-family="${SANS}" font-size="13.5" fill="${t.muted}">${esc(line)}</text>`).join('');
  const status = p.status === 'private'
    ? `${lucide('lock', W - P - 76, 27, 14, t.faint)}<text x="${W - P}" y="39" text-anchor="end" font-family="${MONO}" font-size="11" letter-spacing="1.2" fill="${t.faint}">PRIVATE</text>`
    : lucide('arrow-up-right', W - P - 18, 25, 18, t.accent);
  return `${svgOpen(W, H, `${p.title}. ${p.text} Built with ${p.stack.replace(/ · /g, ', ')}.`)}
${cardRect(W, H, t)}
<rect x="${P}" y="20" width="32" height="32" rx="9" fill="${t.panel}"/>
${lucide(p.icon, P + 7, 27, 18, t.accent)}
<text x="${P + 44}" y="40" font-family="${MONO}" font-size="10.5" letter-spacing="1.6" fill="${t.faint}">${esc(p.eyebrow)}</text>
${status}
<text x="${P}" y="84" font-family="${SANS}" font-size="20" font-weight="600" letter-spacing="-0.2" fill="${t.ink}">${esc(p.title)}</text>
${text}
<text x="${P}" y="${H - 20}" font-family="${MONO}" font-size="10.5" fill="${t.faint}">${esc(p.stack)}</text>
</svg>`;
}

function stack(t, group, index) {
  const W = 416, H = 166, P = 24;
  const items = group.items.map(([label, name], i) => {
    const x = P + (i % 3) * 126, y = 62 + Math.floor(i / 3) * 30;
    return `${icon(name, x, y, 16, t.muted)}<text x="${x + 25}" y="${y + 12.5}" font-family="${SANS}" font-size="13" fill="${t.ink}">${esc(label)}</text>`;
  }).join('');
  return `${svgOpen(W, H, `${group.title}: ${group.items.map(([label]) => label).join(', ')}`)}
${cardRect(W, H, t)}
<text x="${P}" y="38" font-family="${MONO}" font-size="11" letter-spacing="2" fill="${t.accent}" font-weight="700">${String(index + 1).padStart(2, '0')}</text>
<text x="${P + 26}" y="38" font-family="${MONO}" font-size="11" letter-spacing="2" fill="${t.faint}">${esc(group.title)}</text>
${items}
</svg>`;
}

function button(t, b) {
  const W = 148, H = 40;
  const fill = b.primary ? t.accent : t.card, ink = b.primary ? t.onAccent : t.ink;
  return `${svgOpen(W, H, b.label)}
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="19.5" fill="${fill}" stroke="${b.primary ? fill : t.border}"/>
${lucide(b.icon, 20, 12, 16, ink)}
<text x="46" y="25" font-family="${SANS}" font-size="14" font-weight="600" fill="${ink}">${esc(b.label)}</text>
${lucide('arrow-up-right', W - 32, 13, 14, ink, ' opacity=".7"')}
</svg>`;
}

const readmeIcon = (name) => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${NEUTRAL_ACCENT}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS.lucide[name]}</svg>`;

// -------------------------------------------------------------------- run ---

const TOKEN = token();
const now = new Date();
const byAccount = {};
for (const a of ACCOUNTS) byAccount[a.key] = await calendar(a.login, now);
const lastDay = [...byAccount.personal.keys()].sort().at(-1);
const stats = summarise(byAccount, day(lastDay));

mkdirSync(OUT, { recursive: true });
for (const file of readdirSync(OUT)) if (file.endsWith('.svg')) rmSync(join(OUT, file));
const write = (name, svg) => writeFileSync(join(OUT, name), svg.replace(/\n+/g, '\n'));
for (const [mode, t] of Object.entries(THEMES)) {
  write(`header-${mode}.svg`, header(t));
  write(`activity-${mode}.svg`, activity(t, stats));
  for (const p of PROJECTS) write(`project-${p.slug}-${mode}.svg`, project(t, p));
  STACK.forEach((g, i) => write(`stack-${g.slug}-${mode}.svg`, stack(t, g, i)));
  for (const b of BUTTONS) write(`btn-${b.slug}-${mode}.svg`, button(t, b));
}
for (const [slug, name] of Object.entries(README_ICONS)) write(`icon-${slug}.svg`, readmeIcon(name));
write('penguin.svg', penguin());

console.log(`Built ${readdirSync(OUT).length} images up to ${lastDay} (${stats.days.length} days, ${stats.months.length} months).`);
