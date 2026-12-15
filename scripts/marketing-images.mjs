// Renders the home page's product pictures from SVG, in light and dark, with sharp.
// Run: node scripts/marketing-images.mjs   (needs the Geist font installed for crisp text)
// next/image then serves each picture as AVIF or WebP at the width each screen needs.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const OUT = new URL("../public/marketing/", import.meta.url);

const THEMES = {
  light: {
    bg: "#fbfbfb", side: "#f6f6f6", card: "#ffffff", border: "#e8e8e8", text: "#1c1c1c", muted: "#6b6b6b",
    soft: "#f1f1f1", ink: "#1f1f1f", inkText: "#fafafa",
    blue: "#2f6fc4", amber: "#a8701a", green: "#2f8a57", red: "#d4322c", violet: "#7a5bd1", pink: "#c2457f", teal: "#23857a",
    glowA: "#c9dcff", glowB: "#e6d6ff", glowC: "#cdeee3",
  },
  dark: {
    bg: "#171717", side: "#1b1b1b", card: "#212121", border: "#2e2e2e", text: "#f2f2f2", muted: "#a1a1a1",
    soft: "#2a2a2a", ink: "#ececec", inkText: "#1c1c1c",
    blue: "#78a7ec", amber: "#e3b05a", green: "#62c08d", red: "#f0736b", violet: "#a993f0", pink: "#ea8ab5", teal: "#5cc7b8",
    glowA: "#22345a", glowB: "#33244f", glowC: "#173a33",
  },
};

// Lucide icon shapes (ISC licence) for the sidebar: dashboard, folder, check, inbox, support, settings.
const ICONS = [
  '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m9 12 2 2 4-4"/>',
  '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24M14.83 9.17l4.24-4.24M14.83 14.83l4.24 4.24M9.17 14.83l-4.24 4.24"/>',
  '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
];
const LOGO = (x, y, size, stroke) =>
  `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></g>`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const text = (x, y, s, { size = 14, weight = 400, fill, anchor = "start" } = {}) =>
  `<text x="${x}" y="${y}" font-family="Geist" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
const rect = (x, y, w, h, r, fill, stroke) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ""}/>`;
// Illustrated people, drawn in a 100x100 box and clipped to a circle. Fictional, for the mock-ups only.
const PEOPLE = {
  AR: { name: "Alex Rivera", skin: "#c68d6b", hair: "#2b1d16", style: "short", shirt: "blue" },
  MK: { name: "Maya Khan", skin: "#a8704f", hair: "#1d1412", style: "long", shirt: "violet" },
  JS: { name: "Jun Sato", skin: "#ecc8a4", hair: "#141414", style: "swoop", shirt: "green" },
  DL: { name: "Dana Lee", skin: "#f1d0b3", hair: "#8a5a33", style: "bob", shirt: "amber" },
  SO: { name: "Sam Okafor", skin: "#6f4730", hair: "#161010", style: "buzz", shirt: "pink" },
  PN: { name: "Priya Nair", skin: "#b98264", hair: "#2a1a14", style: "bun", shirt: "teal" },
};
const TINTS = {
  light: { blue: "#dbe6fb", violet: "#e7defb", green: "#d8efe2", amber: "#f6e7cf", pink: "#f7dbe8", teal: "#d3eeea" },
  dark: { blue: "#26344f", violet: "#33294d", green: "#1f3a2d", amber: "#45351e", pink: "#47263a", teal: "#1c3a37" },
};
const SHIRTS = { blue: "#3b6fc0", violet: "#7457c9", green: "#2f8a57", amber: "#c08a2d", pink: "#c2457f", teal: "#23857a" };
const HAIR = {
  short: { front: "M32 42C31 26 41 20 51 20C62 20 70 27 68 42C66 34 60 30 50 31C42 31 36 34 32 42Z" },
  long: { back: "M30 46C28 24 40 17 50 17C60 17 72 24 70 46L72 74Q50 80 28 74Z", front: "M33 40C34 27 43 22 51 22C60 22 67 28 67 40C62 32 55 29 48 31C42 32 37 35 33 40Z" },
  swoop: { front: "M31 41C29 24 44 17 55 20C67 23 71 33 68 43C64 32 55 29 45 33C39 35 34 37 31 41Z" },
  bob: { back: "M30 50C28 25 40 18 50 18C61 18 72 25 70 50L70 62Q50 66 30 62Z", front: "M33 40C34 27 43 22 51 22C60 22 67 28 67 40C62 32 55 29 48 31C42 32 37 35 33 40Z" },
  buzz: { front: "M33 39C34 26 42 22 50 22C59 22 66 26 67 39C62 31 56 29 50 29C44 29 38 31 33 39Z", opacity: 0.85 },
  bun: { back: "M42 14a8 8 0 1 0 16 0a8 8 0 1 0-16 0Z", front: "M33 41C33 27 42 21 50 21C59 21 67 27 67 41C62 32 56 29 49 30C42 31 37 35 33 41Z" },
};
let clipId = 0;
function person(key, mode) {
  const p = PEOPLE[key];
  const h = HAIR[p.style];
  const id = `c${++clipId}`;
  return `<clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath><g clip-path="url(#${id})">
  <rect width="100" height="100" fill="${TINTS[mode][p.shirt]}"/>
  ${h.back ? `<path d="${h.back}" fill="${p.hair}"/>` : ""}
  <path d="M12 106C12 82 30 73 50 73C70 73 88 82 88 106Z" fill="${SHIRTS[p.shirt]}"/>
  <rect x="43" y="56" width="14" height="19" rx="6" fill="${p.skin}"/><rect x="43" y="56" width="14" height="19" rx="6" fill="#000" opacity="0.12"/>
  <ellipse cx="50" cy="44" rx="17" ry="19" fill="${p.skin}"/>
  <path d="${h.front}" fill="${p.hair}"${h.opacity ? ` opacity="${h.opacity}"` : ""}/>
  <circle cx="44" cy="46" r="1.7" fill="#1a1412"/><circle cx="56" cy="46" r="1.7" fill="#1a1412"/>
  <path d="M45.5 53.5Q50 57 54.5 53.5" fill="none" stroke="#1a1412" stroke-width="1.5" stroke-linecap="round" opacity="0.75"/>
  </g>`;
}
const mode = (t) => (t.bg === "#fbfbfb" ? "light" : "dark");
/** A drawn face in a circle of radius r centred on cx, cy. */
const avatar = (cx, cy, r, key, _fill, t) =>
  `<g transform="translate(${cx - r} ${cy - r}) scale(${(2 * r) / 100})">${person(key, mode(t))}</g>`;

function dashboard(t) {
  const W = 1600, H = 1000;
  const nav = ["Dashboard", "Projects", "Tasks", "Inbox", "Support", "Settings"];
  const tasks = [
    ["Review pricing page", "Urgent", t.red, "MK", t.violet, "Today", false],
    ["Pick final fonts", "Medium", t.blue, "JS", t.green, "Tomorrow", false],
    ["QA on small phones", "High", t.amber, "AR", t.blue, "Thu", false],
    ["Write launch copy", "High", t.amber, "AR", t.blue, "Done", true],
    ["Send beta invites", "Medium", t.blue, "MK", t.violet, "Mon", false],
  ];
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  s += rect(0, 0, W, H, 0, t.bg);
  // sidebar
  s += rect(0, 0, 260, H, 0, t.side) + `<line x1="260" y1="0" x2="260" y2="${H}" stroke="${t.border}"/>`;
  s += rect(28, 30, 32, 32, 9, t.ink) + LOGO(35, 37, 18, t.inkText);
  s += text(72, 52, "Project Planner", { size: 16, weight: 600, fill: t.text });
  nav.forEach((n, i) => {
    const y = 104 + i * 42;
    if (i === 0) s += rect(16, y - 26, 228, 38, 10, t.soft);
    s += `<g transform="translate(31 ${y - 16}) scale(0.8)" fill="none" stroke="${i === 0 ? t.text : t.muted}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[i]}</g>`;
    s += text(62, y, n, { size: 15, weight: i === 0 ? 500 : 400, fill: i === 0 ? t.text : t.muted });
  });
  s += text(34, 420, "Projects", { size: 12, weight: 500, fill: t.muted });
  [["Website relaunch", t.blue], ["Mobile app", t.violet], ["Q1 hiring", t.green]].forEach(([n, c], i) => {
    s += `<circle cx="40" cy="${450 + i * 36}" r="5" fill="${c}"/>` + text(58, 455 + i * 36, n, { size: 14, fill: t.text });
  });
  s += avatar(46, 940, 16, "AR", t.blue, t) + text(72, 936, "Alex Rivera", { size: 14, weight: 500, fill: t.text }) + text(72, 954, "Owner", { size: 12, fill: t.muted });
  // header
  s += text(310, 82, "Good morning, Alex", { size: 30, weight: 600, fill: t.text });
  s += text(310, 112, "6 tasks are due this week. 2 need you today.", { size: 15, fill: t.muted });
  s += rect(1330, 52, 230, 40, 10, t.ink) + text(1445, 78, "New task", { size: 15, weight: 500, fill: t.inkText, anchor: "middle" });
  // stat cards
  const stats = [["Open tasks", "18", "+3 this week", t.blue], ["Due this week", "6", "2 today", t.amber], ["Done this month", "42", "Best month yet", t.green]];
  stats.forEach(([l, v, d, c], i) => {
    const x = 310 + i * 422;
    s += rect(x, 150, 398, 136, 18, t.card, t.border);
    s += text(x + 26, 190, l, { size: 14, weight: 500, fill: t.muted });
    s += text(x + 26, 248, v, { size: 44, weight: 600, fill: t.text });
    s += `<circle cx="${x + 26 + v.length * 27 + 16}" cy="236" r="4" fill="${c}"/>` + text(x + 26 + v.length * 27 + 28, 241, d, { size: 14, fill: t.muted });
  });
  // task list card
  s += rect(310, 314, 820, 640, 18, t.card, t.border);
  s += text(338, 356, "My tasks", { size: 18, weight: 600, fill: t.text });
  s += rect(1004, 334, 100, 32, 8, t.soft) + text(1054, 355, "This week", { size: 13, weight: 500, fill: t.muted, anchor: "middle" });
  tasks.forEach(([name, prio, pc, who, wc, due, done], i) => {
    const y = 404 + i * 104;
    if (i) s += `<line x1="338" y1="${y - 42}" x2="1102" y2="${y - 42}" stroke="${t.border}"/>`;
    s += done
      ? `<circle cx="352" cy="${y}" r="11" fill="${t.ink}"/><path d="M346 ${y}l4 4 8-8" fill="none" stroke="${t.inkText}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<circle cx="352" cy="${y}" r="10.5" fill="none" stroke="${t.muted}" stroke-width="1.5"/>`;
    s += text(378, y - 2, name, { size: 17, weight: 500, fill: done ? t.muted : t.text });
    if (done) s += `<line x1="378" y1="${y - 8}" x2="${378 + name.length * 7.9}" y2="${y - 8}" stroke="${t.muted}"/>`;
    s += `<circle cx="382" cy="${y + 21}" r="4" fill="${pc}"/>` + text(394, y + 26, `${prio} · Website relaunch`, { size: 13, fill: t.muted });
    s += rect(940, y - 16, 84, 30, 8, due === "Today" ? t.ink : t.soft) + text(982, y + 4, due, { size: 13, weight: 500, fill: due === "Today" ? t.inkText : t.muted, anchor: "middle" });
    s += avatar(1072, y, 15, who, wc, t);
  });
  // project progress card
  s += rect(1154, 314, 406, 300, 18, t.card, t.border);
  s += text(1182, 356, "Website relaunch", { size: 18, weight: 600, fill: t.text });
  s += text(1182, 382, "12 of 20 tasks done", { size: 14, fill: t.muted });
  s += rect(1182, 404, 350, 10, 5, t.soft) + rect(1182, 404, 210, 10, 5, t.ink);
  const bars = [["Design", 0.9, t.violet], ["Build", 0.62, t.blue], ["Launch", 0.25, t.amber]];
  bars.forEach(([l, p, c], i) => {
    const y = 456 + i * 48;
    s += text(1182, y + 5, l, { size: 14, fill: t.muted }) + rect(1262, y - 8, 270, 18, 6, t.soft) + rect(1262, y - 8, 270 * p, 18, 6, c);
  });
  // presence card
  s += rect(1154, 638, 406, 316, 18, t.card, t.border);
  s += text(1182, 680, "Around now", { size: 18, weight: 600, fill: t.text });
  const people = [["MK", "Maya Khan", "Editing Review pricing page", t.violet, true], ["JS", "Jun Sato", "Active now", t.green, true], ["DL", "Dana Lee", "Last seen 20 min ago", t.amber, false]];
  people.forEach(([i2, n, st, c, on], i) => {
    const y = 730 + i * 70;
    s += avatar(1200, y, 20, i2, c, t) + `<circle cx="1214" cy="${y + 14}" r="6" fill="${on ? t.green : t.muted}" stroke="${t.card}" stroke-width="3"/>`;
    s += text(1236, y - 3, n, { size: 15, weight: 500, fill: t.text }) + text(1236, y + 18, st, { size: 13, fill: t.muted });
  });
  return s + "</svg>";
}

function og(t) {
  const W = 1200, H = 630;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
  <radialGradient id="a" cx="15%" cy="10%" r="60%"><stop offset="0" stop-color="${t.glowA}"/><stop offset="1" stop-color="${t.bg}" stop-opacity="0"/></radialGradient>
  <radialGradient id="b" cx="90%" cy="0%" r="55%"><stop offset="0" stop-color="${t.glowB}"/><stop offset="1" stop-color="${t.bg}" stop-opacity="0"/></radialGradient>
  <radialGradient id="c" cx="75%" cy="100%" r="60%"><stop offset="0" stop-color="${t.glowC}"/><stop offset="1" stop-color="${t.bg}" stop-opacity="0"/></radialGradient></defs>`;
  s += rect(0, 0, W, H, 0, t.bg) + `<rect width="${W}" height="${H}" fill="url(#a)"/><rect width="${W}" height="${H}" fill="url(#b)"/><rect width="${W}" height="${H}" fill="url(#c)"/>`;
  s += rect(80, 80, 44, 44, 12, t.ink) + LOGO(90, 90, 24, t.inkText) + text(140, 112, "Project Planner", { size: 26, weight: 600, fill: t.text });
  s += text(80, 300, "Plan the work.", { size: 76, weight: 600, fill: t.text });
  s += text(80, 390, "Keep everyone in step.", { size: 76, weight: 600, fill: t.text });
  const lanes = [[t.blue, 80, 360], [t.violet, 300, 300], [t.green, 520, 380], [t.amber, 760, 300]];
  lanes.forEach(([c, x, w], i) => (s += rect(x, 460 + i * 26, w, 16, 8, c)));
  s += text(80, 590, "Projects, tasks, roles and live presence. Free to start.", { size: 24, fill: t.muted });
  return s + "</svg>";
}


// ---- Product tour slides: one view each, without the sidebar, so the detail reads at carousel size.
const tint = (hex, t, a = 0.14) => `${hex}${Math.round(a * 255).toString(16).padStart(2, "0")}`;
const svgOpen = (W, H) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;

function frame(t, title, sub, active) {
  let s = svgOpen(1600, 1000) + rect(0, 0, 1600, 1000, 0, t.bg);
  s += `<circle cx="78" cy="76" r="9" fill="${t.blue}"/>` + text(100, 86, title, { size: 30, weight: 600, fill: t.text });
  s += text(64, 122, sub, { size: 16, fill: t.muted });
  const tabs = ["List", "Board", "Calendar", "Team"];
  s += rect(1140, 52, 396, 46, 12, t.soft);
  tabs.forEach((tab, i) => {
    const x = 1146 + i * 96;
    if (tab === active) s += rect(x, 57, 92, 36, 9, t.card, t.border);
    s += text(x + 46, 81, tab, { size: 15, weight: 500, fill: tab === active ? t.text : t.muted, anchor: "middle" });
  });
  return s;
}

function board(t) {
  const cols = [
    ["To do", [["QA on small phones", "High", t.amber, "AR", "Thu 18"], ["Send beta invites", "Medium", t.blue, "MK", "Mon 22"], ["Draft help articles", "Medium", t.blue, "PN", "Wed 24"]]],
    ["In progress", [["Review pricing page", "Urgent", t.red, "MK", "Today"], ["Pick final fonts", "Medium", t.blue, "JS", "Tue 15"]]],
    ["Done", [["Write launch copy", "High", t.amber, "AR", "Dec 9"], ["Set up analytics", "Medium", t.blue, "SO", "Dec 8"]]],
  ];
  let s = frame(t, "Website relaunch", "Tap a card to move it along. 7 tasks, 2 done.", "Board");
  cols.forEach(([label, cards], c) => {
    const x = 64 + c * 496;
    s += rect(x, 160, 480, 800, 22, t.side, t.border);
    s += text(x + 24, 204, label, { size: 17, weight: 600, fill: t.text });
    s += rect(x + 24 + label.length * 9.6 + 10, 186, 30, 24, 12, t.soft) + text(x + 24 + label.length * 9.6 + 25, 203, String(cards.length), { size: 13, weight: 500, fill: t.muted, anchor: "middle" });
    cards.forEach(([name, prio, pc, who, due], i) => {
      const y = 232 + i * 176;
      const done = c === 2;
      s += rect(x + 16, y, 448, 156, 16, t.card, t.border);
      s += text(x + 40, y + 44, name, { size: 19, weight: 500, fill: done ? t.muted : t.text });
      if (done) s += `<line x1="${x + 40}" y1="${y + 38}" x2="${x + 40 + name.length * 9}" y2="${y + 38}" stroke="${t.muted}"/>`;
      s += rect(x + 40, y + 66, prio.length * 8.6 + 34, 28, 14, tint(pc, t)) + `<circle cx="${x + 56}" cy="${y + 80}" r="5" fill="${pc}"/>` + text(x + 68, y + 85, prio, { size: 14, weight: 500, fill: t.text });
      s += `<g transform="translate(${x + 40} ${y + 112}) scale(0.75)" fill="none" stroke="${t.muted}" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></g>`;
      s += text(x + 66, y + 128, due, { size: 14, weight: due === "Today" ? 600 : 400, fill: due === "Today" ? t.red : t.muted });
      s += avatar(x + 424, y + 122, 18, who, null, t);
    });
  });
  return s + "</svg>";
}

function calendar(t) {
  let s = frame(t, "December 2026", "Due dates for every project, in one month.", "Calendar");
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const X = 64, Y = 160, CW = 210.3, RH = 158;
  s += rect(X, Y, CW * 7, 46 + RH * 5, 20, t.card, t.border);
  days.forEach((d, i) => (s += text(X + i * CW + 18, Y + 30, d, { size: 14, weight: 500, fill: t.muted })));
  s += `<line x1="${X}" y1="${Y + 46}" x2="${X + CW * 7}" y2="${Y + 46}" stroke="${t.border}"/>`;
  for (let r = 1; r < 5; r++) s += `<line x1="${X}" y1="${Y + 46 + r * RH}" x2="${X + CW * 7}" y2="${Y + 46 + r * RH}" stroke="${t.border}"/>`;
  for (let c = 1; c < 7; c++) s += `<line x1="${X + c * CW}" y1="${Y}" x2="${X + c * CW}" y2="${Y + 46 + RH * 5}" stroke="${t.border}"/>`;
  const events = {
    3: [["Kick-off", t.violet]], 8: [["Analytics live", t.green]], 9: [["Launch copy", t.amber]],
    14: [["Review pricing", t.red], ["Standup notes", t.blue]], 15: [["Pick fonts", t.blue]], 18: [["QA on phones", t.amber]],
    22: [["Beta invites", t.blue], ["Hiring sync", t.teal]], 24: [["Help articles", t.violet]], 29: [["Release", t.pink]],
  };
  // December 2026 starts on a Tuesday; the grid starts on Monday 30 November.
  for (let i = 0; i < 35; i++) {
    const day = i; // 0 = Nov 30
    const label = day === 0 ? 30 : day > 31 ? day - 31 : day;
    const muted = day === 0 || day > 31;
    const x = X + (i % 7) * CW, y = Y + 46 + Math.floor(i / 7) * RH;
    if (day === 14) s += `<circle cx="${x + 28}" cy="${y + 26}" r="17" fill="${t.ink}"/>`;
    s += text(x + 28, y + 32, String(label), { size: 15, weight: day === 14 ? 600 : 400, fill: day === 14 ? t.inkText : muted ? t.border : t.text, anchor: "middle" });
    (events[day] || []).forEach(([name, c], k) => {
      const ey = y + 52 + k * 42;
      s += rect(x + 10, ey, CW - 20, 34, 8, tint(c, t, 0.16)) + rect(x + 10, ey, 4, 34, 2, c) + text(x + 24, ey + 23, name, { size: 14, weight: 500, fill: t.text });
    });
  }
  return s + "</svg>";
}

function roles(t) {
  let s = frame(t, "Roles and permissions", "Ranks decide who can manage whom.", "Team");
  const rs = [["Owner", t.violet, 1], ["Lead", t.blue, 2], ["Editor", t.teal, 6], ["Viewer", t.amber, 3]];
  s += rect(64, 160, 440, 800, 22, t.card, t.border) + text(92, 208, "Ranks", { size: 18, weight: 600, fill: t.text });
  rs.forEach(([r, c, n], i) => {
    const y = 240 + i * 112;
    s += rect(88, y, 392, 92, 16, i === 1 ? t.soft : t.card, t.border);
    s += text(118, y + 54, String(i + 1), { size: 22, weight: 600, fill: t.muted });
    s += `<circle cx="164" cy="${y + 46}" r="7" fill="${c}"/>` + text(184, y + 44, r, { size: 18, weight: 600, fill: t.text }) + text(184, y + 68, `${n} ${n === 1 ? "person" : "people"}`, { size: 14, fill: t.muted });
    s += `<g transform="translate(440 ${y + 34}) scale(1)" fill="${t.muted}"><circle cx="4" cy="4" r="2"/><circle cx="12" cy="4" r="2"/><circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="4" cy="20" r="2"/><circle cx="12" cy="20" r="2"/></g>`;
  });
  s += text(92, 720, "Drag to reorder. Nobody can manage", { size: 15, fill: t.muted }) + text(92, 744, "someone ranked above them.", { size: 15, fill: t.muted });
  const perms = ["View tasks", "Edit tasks", "Approve status changes", "Invite members", "Manage roles", "Billing"];
  const grid = [[1, 1, 1, 1], [1, 1, 1, 0], [1, 1, 0, 0], [1, 1, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0]];
  s += rect(528, 160, 1008, 800, 22, t.card, t.border) + text(560, 208, "What each role can do", { size: 18, weight: 600, fill: t.text });
  rs.forEach(([r], i) => (s += text(1000 + i * 140, 262, r, { size: 15, weight: 500, fill: t.muted, anchor: "middle" })));
  perms.forEach((p, i) => {
    const y = 330 + i * 100;
    s += `<line x1="560" y1="${y - 44}" x2="1504" y2="${y - 44}" stroke="${t.border}"/>` + text(560, y + 6, p, { size: 17, weight: 500, fill: t.text });
    grid[i].forEach((on, j) => {
      const cx = 1000 + j * 140;
      s += rect(cx - 26, y - 14, 52, 30, 15, on ? t.ink : t.soft) + `<circle cx="${on ? cx + 11 : cx - 11}" cy="${y + 1}" r="11" fill="${on ? t.inkText : t.card}"/>`;
    });
  });
  return s + "</svg>";
}

function team(t) {
  let s = frame(t, "Team", "6 people. 3 around right now.", "Team");
  const members = [["MK", "Owner", "Editing Review pricing page", true], ["AR", "Lead", "Active now", true], ["JS", "Editor", "Active now", true], ["PN", "Editor", "Last seen 20 min ago", false], ["DL", "Viewer", "Last seen yesterday", false], ["SO", "Editor", "Last seen 2 days ago", false]];
  s += rect(64, 160, 880, 800, 22, t.card, t.border);
  members.forEach(([k, role, status, on], i) => {
    const y = 236 + i * 118;
    if (i) s += `<line x1="96" y1="${y - 59}" x2="912" y2="${y - 59}" stroke="${t.border}"/>`;
    s += avatar(130, y, 30, k, null, t) + `<circle cx="152" cy="${y + 22}" r="8" fill="${on ? t.green : t.muted}" stroke="${t.card}" stroke-width="4"/>`;
    s += text(184, y - 4, PEOPLE[k].name, { size: 19, weight: 600, fill: t.text }) + text(184, y + 22, status, { size: 15, fill: on ? t.green : t.muted });
    s += rect(780, y - 18, 104, 36, 18, t.soft) + text(832, y + 6, role, { size: 14, weight: 500, fill: t.text, anchor: "middle" });
  });
  s += rect(968, 160, 568, 800, 22, t.card, t.border) + text(1000, 208, "Recent activity", { size: 18, weight: 600, fill: t.text });
  const feed = [["MK", "moved Review pricing page", "to In progress", "2 min ago"], ["JS", "commented on Pick final fonts", "“Geist at 600 for headings?”", "14 min ago"], ["AR", "finished Write launch copy", "Website relaunch", "1 h ago"], ["PN", "joined the project", "as Editor", "3 h ago"], ["SO", "set up analytics", "Website relaunch", "Yesterday"]];
  feed.forEach(([k, a, b, when], i) => {
    const y = 270 + i * 132;
    if (i < feed.length - 1) s += `<line x1="1022" y1="${y + 26}" x2="1022" y2="${y + 106}" stroke="${t.border}" stroke-width="2"/>`;
    s += avatar(1022, y, 20, k, null, t);
    s += text(1056, y - 4, `${PEOPLE[k].name.split(" ")[0]} ${a}`, { size: 16, weight: 500, fill: t.text }) + text(1056, y + 20, b, { size: 15, fill: t.muted }) + text(1056, y + 44, when, { size: 13, fill: t.muted });
  });
  return s + "</svg>";
}

// ---- Banner for the closing call to action: a few floating pieces of the app on a soft field.
function banner(t) {
  const W = 1200, H = 760;
  let s = svgOpen(W, H) + `<defs>
  <radialGradient id="ba" cx="20%" cy="20%" r="65%"><stop offset="0" stop-color="${t.glowA}"/><stop offset="1" stop-color="${t.glowA}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bb" cx="85%" cy="25%" r="60%"><stop offset="0" stop-color="${t.glowB}"/><stop offset="1" stop-color="${t.glowB}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bc" cx="60%" cy="100%" r="70%"><stop offset="0" stop-color="${t.glowC}"/><stop offset="1" stop-color="${t.glowC}" stop-opacity="0"/></radialGradient>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
  <filter id="sh" x="-60%" y="-60%" width="220%" height="260%"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000" flood-opacity="${mode(t) === "light" ? 0.14 : 0.45}"/></filter></defs>`;
  s += rect(0, 0, W, H, 0, t.bg) + `<rect width="${W}" height="${H}" fill="url(#ba)"/><rect width="${W}" height="${H}" fill="url(#bb)"/><rect width="${W}" height="${H}" fill="url(#bc)"/>`;
  // a little grain stops the gradients from banding once compressed
  s += `<rect width="${W}" height="${H}" filter="url(#grain)" opacity="${mode(t) === "light" ? 0.05 : 0.07}"/>`;
  // dotted path through the people
  s += `<path d="M90 610C260 520 300 300 520 330S820 600 1110 170" fill="none" stroke="${t.muted}" stroke-opacity="0.45" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>`;
  [["MK", 150, 572, 34], ["JS", 560, 338, 30], ["PN", 1060, 214, 32]].forEach(([k, x, y, r]) => {
    s += `<circle cx="${x}" cy="${y}" r="${r + 7}" fill="${t.card}" filter="url(#sh)"/>` + avatar(x, y, r, k, null, t);
  });
  // task card
  s += `<g transform="rotate(-5 330 200)" filter="url(#sh)">` + rect(150, 110, 380, 170, 22, t.card, t.border);
  s += `<circle cx="190" cy="160" r="12" fill="none" stroke="${t.muted}" stroke-width="2"/>` + text(216, 167, "Review pricing page", { size: 21, weight: 600, fill: t.text });
  s += rect(182, 196, 104, 32, 16, tint(t.red, t)) + `<circle cx="200" cy="212" r="5" fill="${t.red}"/>` + text(212, 218, "Urgent", { size: 15, weight: 500, fill: t.text });
  s += text(300, 218, "Due today", { size: 15, fill: t.muted }) + avatar(492, 236, 18, "MK", null, t) + `</g>`;
  // week strip
  s += `<g transform="rotate(4 820 470)" filter="url(#sh)">` + rect(640, 380, 400, 196, 22, t.card, t.border) + text(668, 422, "This week", { size: 18, weight: 600, fill: t.text });
  ["M", "T", "W", "T", "F"].forEach((d, i) => {
    const x = 668 + i * 70;
    s += text(x + 26, 456, d, { size: 14, weight: 500, fill: t.muted, anchor: "middle" });
    s += rect(x, 470, 56, 80, 12, i === 0 ? t.ink : t.soft);
    s += text(x + 28, 500, String(14 + i), { size: 16, weight: 600, fill: i === 0 ? t.inkText : t.text, anchor: "middle" });
    const c = [t.red, t.blue, null, t.amber, t.violet][i];
    if (c) s += rect(x + 12, 516, 32, 8, 4, c) + (i % 2 ? rect(x + 12, 530, 22, 8, 4, c) : "");
  });
  s += `</g>`;
  // toast
  s += `<g filter="url(#sh)">` + rect(300, 470, 300, 72, 36, t.ink) + `<circle cx="340" cy="506" r="15" fill="${t.green}"/><path d="M333 506l5 5 9-9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += text(368, 513, "Moved to Done", { size: 19, weight: 600, fill: t.inkText }) + `</g>`;
  // sparkles
  [[1110, 600, t.blue], [120, 300, t.violet], [700, 140, t.pink], [880, 680, t.teal]].forEach(([x, y, c]) => (s += `<circle cx="${x}" cy="${y}" r="7" fill="${c}" opacity="0.7"/>`));
  return s + "</svg>";
}

// ---- Soft colour field for section backgrounds. Blurred, so it compresses to a few kilobytes.
function field(t) {
  const blobs = mode(t) === "light"
    ? [["#9fbdf5", 380, 260, 300], ["#c2abf2", 1400, 200, 340], ["#f2b3cf", 1100, 900, 300], ["#a9e0d6", 300, 1000, 260]]
    : [["#20335e", 380, 260, 320], ["#35265c", 1400, 200, 360], ["#4a2340", 1100, 900, 320], ["#163d38", 300, 1000, 280]];
  return svgOpen(1920, 1200) + rect(0, 0, 1920, 1200, 0, t.bg) + blobs.map(([c, x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="0.8"/>`).join("") + "</svg>";
}

await mkdir(OUT, { recursive: true });
await mkdir(new URL("avatars/", OUT), { recursive: true });
const png = (svg, density = 144) => sharp(Buffer.from(svg), { density }).png({ compressionLevel: 9 });
for (const [name, theme] of Object.entries(THEMES)) {
  for (const [slide, draw] of Object.entries({ board, calendar, roles, team })) await png(draw(theme)).toFile(new URL(`tour-${slide}-${name}.png`, OUT).pathname);
  await sharp(Buffer.from(banner(theme)), { density: 144 }).webp({ quality: 92 }).toFile(new URL(`banner-${name}.webp`, OUT).pathname);
  await sharp(Buffer.from(field(theme))).blur(140).webp({ quality: 70 }).toFile(new URL(`field-${name}.webp`, OUT).pathname);
}
// Avatars: 256px squares (the circle is drawn in), served by next/image at 32 to 96 px.
for (const key of Object.keys(PEOPLE)) {
  await sharp(Buffer.from(`${svgOpen(100, 100)}${person(key, "light")}</svg>`), { density: 72 * 2.56 }).resize(256, 256).png({ compressionLevel: 9 }).toFile(new URL(`avatars/${key.toLowerCase()}.png`, OUT).pathname);
}
for (const [name, theme] of Object.entries(THEMES)) {
  // Rendered at twice the drawn size so text stays sharp on high-density screens.
  await sharp(Buffer.from(dashboard(theme)), { density: 144 }).png({ compressionLevel: 9, palette: false }).toFile(new URL(`dashboard-${name}.png`, OUT).pathname);
  // Phones get a tighter crop (the task list and who's around) so the text stays readable.
  await sharp(Buffer.from(dashboard(theme)), { density: 144 })
    .extract({ left: 590, top: 270, width: 1700, height: 1680 })
    .png({ compressionLevel: 9 })
    .toFile(new URL(`dashboard-${name}-phone.png`, OUT).pathname);
  if (name === "light") await sharp(Buffer.from(og(theme))).png({ compressionLevel: 9 }).toFile(new URL("og.png", OUT).pathname);
}
console.log("done");
